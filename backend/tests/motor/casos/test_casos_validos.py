import json
from collections import Counter
from datetime import date
from graphlib import CycleError, TopologicalSorter
from pathlib import Path

import pytest

CASES = sorted(Path(__file__).parent.glob("*.json"))


def _date(value: str) -> date:
    assert isinstance(value, str)
    parsed = date.fromisoformat(value)
    assert parsed.isoformat() == value
    return parsed


def _minutes(value: object, minimum: int = 1) -> None:
    assert type(value) is int and value >= minimum


@pytest.mark.parametrize("path", CASES, ids=[path.stem for path in CASES])
def test_valid_case(path: Path) -> None:
    """RF-04, RF-06, RN-01, RN-02, RN-03, RN-05 y RN-07: validar el caso, no repartir."""
    case = json.loads(path.read_text(encoding="utf-8"))
    required = {"description", "input", "expected"}
    assert required <= case.keys() <= required | {"depende_de_pregunta"}
    assert isinstance(case["description"], str) and case["description"].strip()
    if "depende_de_pregunta" in case:
        questions = case["depende_de_pregunta"]
        assert isinstance(questions, list) and questions
        assert all(type(number) is int and number > 0 for number in questions)

    assert case["input"].keys() == {"capacity", "orders", "activities"}
    capacity, orders, activities = (case["input"][key] for key in ("capacity", "orders", "activities"))
    assert all(isinstance(mapping, dict) and mapping for mapping in (capacity, orders, activities))
    for days in capacity.values():
        assert isinstance(days, dict)
        for day, minutes in days.items():
            _date(day)
            _minutes(minutes, minimum=0)
    for order in orders.values():
        assert order.keys() == {"priority", "due_date"}
        assert order["priority"] in ("normal", "urgent")
        _date(order["due_date"])

    durations = {}
    dependencies = {}
    for activity_id, activity in activities.items():
        assert activity.keys() == {"order", "area", "total_minutes", "type", "people", "depends_on"}
        assert activity["order"] in orders and activity["area"] in capacity
        assert activity["type"] in ("unit", "batch")
        total, people = activity["total_minutes"], activity["people"]
        _minutes(total)
        assert type(people) is int and people >= 1
        durations[activity_id] = (total + people - 1) // people if activity["type"] == "unit" else total
        previous = activity["depends_on"]
        assert isinstance(previous, list) and all(item in activities for item in previous)
        dependencies[activity_id] = previous

    expected = case["expected"]
    assert expected.keys() == {"allocation", "warnings"}
    allocation, warnings = expected["allocation"], expected["warnings"]
    assert isinstance(allocation, dict) and allocation.keys() <= activities.keys()
    assert isinstance(warnings, list)

    try:
        TopologicalSorter(dependencies).prepare()
    except CycleError:
        assert allocation == {}
        assert warnings == [{"code": "dependency_cycle"}]
        return

    remaining = {}
    for warning in warnings:
        assert warning.keys() == {"code", "activity", "remaining_minutes"}
        assert warning["code"] == "insufficient_capacity"
        activity_id = warning["activity"]
        assert activity_id in activities and activity_id not in remaining
        _minutes(warning["remaining_minutes"])
        remaining[activity_id] = warning["remaining_minutes"]

    used = Counter()
    for activity_id, days in allocation.items():
        assert isinstance(days, dict) and days
        activity = activities[activity_id]
        area, people = activity["area"], activity["people"]
        due = _date(orders[activity["order"]]["due_date"])
        for day, minutes in days.items():
            assert _date(day) <= due
            _minutes(minutes)
            used[area, day] += minutes * people
            assert used[area, day] <= capacity[area].get(day, 0), (area, day)
        for previous in dependencies[activity_id]:
            assert previous in allocation and previous not in remaining, (activity_id, previous)
            assert max(allocation[previous]) <= min(days), (activity_id, previous)

    for activity_id, duration in durations.items():
        assigned = sum(allocation.get(activity_id, {}).values())
        assert assigned + remaining.get(activity_id, 0) == duration, activity_id
