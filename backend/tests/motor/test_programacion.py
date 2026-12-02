import json
from copy import deepcopy
from dataclasses import FrozenInstanceError, replace
from datetime import date, datetime, time
from pathlib import Path

import pytest

from app.motor.programacion import (
    Activity,
    Assignment,
    Order,
    Schedule,
    ScheduleRequest,
    ScheduleWarning,
    activity_kind,
    schedule_production,
)

CASES = Path(__file__).with_name("casos")
MONDAY = date(2030, 4, 1)
TUESDAY = date(2030, 4, 2)


@pytest.mark.parametrize(
    ("case_name", "people", "limit"),
    [
        ("rn02_multi_day", 1, 60),
        ("rn03_cross_area", 1, 60),
        ("rn03_batch_overlap", 1, 40),
        ("rn05_urgent", 1, 60),
        ("rn07_insufficient_capacity", 1, 60),
        ("rf04_one_day", 1, 60),
        ("rf04_cycle", 2, 60),
        pytest.param("rf06_unit_two_people", 2, 60, id="rn01_rf06_unit_two_people"),
        pytest.param("rf06_batch_two_people", 2, 60, id="rn01_rf06_batch_two_people"),
    ],
    ids=lambda value: value if isinstance(value, str) else None,
)
def test_schedule_json_case(case_name, people, limit):
    case = json.loads((CASES / f"{case_name}.json").read_text(encoding="utf-8"))
    data = case["input"]
    capacity = {
        area: {date.fromisoformat(day): minutes for day, minutes in days.items()}
        for area, days in data["capacity"].items()
    }
    days = {day for by_day in capacity.values() for day in by_day}
    work_periods = {}
    overtime = {}
    if len(capacity) == 1:
        # Estos casos caben en un solo horario semanal con la dotación indicada.
        for day, minutes in next(iter(capacity.values())).items():
            duration, remainder = divmod(minutes, people)
            assert remainder == 0
            end_hour, end_minute = divmod(8 * 60 + duration, 60)
            work_periods[day.weekday()] = ((time(8), time(end_hour, end_minute)),)
    else:
        # El horario ordinario es común a todas las áreas. Se representan los dos
        # casos con días escalonados mediante extras en los días y áreas del JSON.
        overtime = capacity

    request = ScheduleRequest(
        start=min(days),
        end=max(days),
        work_periods=work_periods,
        holidays=frozenset(),
        people_by_area=dict.fromkeys(capacity, people),
        overtime=overtime,
        minutes_per_person={area: dict.fromkeys(by_day, limit) for area, by_day in capacity.items()},
        orders={
            order_id: Order(date.fromisoformat(order["due_date"]), order["priority"])
            for order_id, order in data["orders"].items()
        },
        activities={
            activity_id: Activity(
                activity["order"], activity["area"], activity["type"], activity["total_minutes"],
                activity["people"], tuple(activity["depends_on"]),
            )
            for activity_id, activity in data["activities"].items()
        },
        same_day_start=False,
    )
    schedule = schedule_production(request)

    actual = {}
    for assignment in schedule.allocation:
        assert type(assignment.day) is date and type(assignment.minutes) is int
        actual.setdefault(assignment.activity, {})[assignment.day.isoformat()] = assignment.minutes
    assert actual == case["expected"]["allocation"]
    assert schedule.warnings == tuple(
        ScheduleWarning(warning["code"], warning.get("activity"), warning.get("remaining_minutes"))
        for warning in case["expected"]["warnings"]
    )


@pytest.fixture
def request_data():
    return ScheduleRequest(
        start=MONDAY,
        end=TUESDAY,
        work_periods={day: ((time(8), time(9)),) for day in (0, 1)},
        holidays=frozenset({TUESDAY}),
        people_by_area={"area": 2},
        overtime={"area": {TUESDAY: 80}},
        minutes_per_person={"area": {MONDAY: 30, TUESDAY: 25}},
        orders={"OPP-1": Order(MONDAY, "urgent")},
        activities={
            "a": Activity("OPP-1", "area", "unit", 60, 2),
            "b": Activity("OPP-1", "area", "batch", 35, 1, ("a",)),
        },
        same_day_start=True,
    )


def test_rn03_rn06_rn07_allocator_is_replaceable(request_data):
    before = deepcopy(request_data)

    def allocate(capacity, orders, activities, *, minutes_per_person, same_day_start):
        assert capacity == {"area": {"2030-04-01": 120, "2030-04-02": 80}}
        assert minutes_per_person == {"area": {"2030-04-01": 30, "2030-04-02": 25}}
        assert orders == {"OPP-1": {"due_date": "2030-04-01", "priority": "urgent"}}
        assert activities == {
            "a": {"order": "OPP-1", "area": "area", "type": "unit", "total_minutes": 60,
                  "people": 2, "depends_on": []},
            "b": {"order": "OPP-1", "area": "area", "type": "batch", "total_minutes": 35,
                  "people": 1, "depends_on": ["a"]},
        }
        assert same_day_start is True
        # Un reparto inyectado puede mutar sus copias sin afectar al llamador.
        capacity["area"].clear()
        minutes_per_person["area"].clear()
        orders["OPP-1"].clear()
        activities["b"]["depends_on"].clear()
        return {
            "allocation": {"a": {"2030-04-02": 17}},
            "warnings": [
                {"code": "late", "activity": "a", "late_minutes": 17},
                {"code": "dependency_incomplete", "activity": "b"},
            ],
        }

    def caller(**kwargs):
        schedule = schedule_production(request_data, **kwargs)
        assert isinstance(schedule, Schedule)
        return schedule.allocation, schedule.warnings

    assert caller() == (
        (Assignment("a", MONDAY, 30), Assignment("b", MONDAY, 30), Assignment("b", TUESDAY, 5)),
        (ScheduleWarning("late", "b", 5),),
    )
    assert caller(allocate=allocate) == (
        (Assignment("a", TUESDAY, 17),),
        (ScheduleWarning("late", "a", 17), ScheduleWarning("dependency_incomplete", "b")),
    )
    assert request_data == before


@pytest.mark.parametrize(
    ("changes", "message"),
    [
        pytest.param({"start": TUESDAY, "end": MONDAY}, "posterior", id="rf04_range"),
        pytest.param({"start": datetime(2030, 4, 1)}, "datetime.date", id="rf04_datetime"),
        pytest.param({"people_by_area": {"area": True}}, "entero", id="rf06_people"),
        pytest.param({"overtime": {"area": {TUESDAY: -1}}}, "negativas", id="rf04_overtime"),
        pytest.param({"minutes_per_person": {}}, "Falta minutes_per_person", id="rn07_missing_limit"),
        pytest.param({"minutes_per_person": {"area": {MONDAY: True}}}, "entero", id="rn07_limit"),
        pytest.param({"same_day_start": 1}, "booleano", id="rn03_flag"),
        pytest.param(
            {"activities": {"a": Activity("OPP-X", "area", "unit", 60, 2)}},
            "pedido desconocido", id="rn06_order",
        ),
        pytest.param(
            {"activities": {"a": Activity("OPP-1", "area", "unit", 60, 2, ("x",))}},
            "dependencia desconocida", id="rn03_dependency",
        ),
    ],
)
def test_schedule_rejects_invalid_input(request_data, changes, message):
    with pytest.raises(ValueError, match=message):
        schedule_production(replace(request_data, **changes))


def test_rf04_contract_records_are_frozen(request_data):
    schedule = schedule_production(request_data)
    for record, field in (
        (request_data, "start"),
        (request_data.orders["OPP-1"], "due_date"),
        (request_data.activities["a"], "people"),
        (schedule, "allocation"),
        (schedule.allocation[0], "minutes"),
        (schedule.warnings[0], "code"),
    ):
        with pytest.raises(FrozenInstanceError):
            setattr(record, field, None)


def test_rn01_activity_kind_translates_carga_types():
    assert activity_kind(" UNIDAD ") == "unit"
    assert activity_kind("lote") == "batch"
    with pytest.raises(ValueError, match="unidad o lote"):
        activity_kind("otro")
