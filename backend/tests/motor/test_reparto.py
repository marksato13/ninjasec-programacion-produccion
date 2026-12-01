import json
from copy import deepcopy
from pathlib import Path

import pytest

from app.motor.reparto import allocate_activities


CASES = sorted(Path(__file__).with_name("casos").glob("*.json"))
DAY_1, DAY_2, DAY_3 = "2030-04-01", "2030-04-02", "2030-04-03"


def _activity(order="normal", area="area-a", minutes=60, *, people=1, kind="unit", previous=()):
    return {
        "order": order, "area": area, "total_minutes": minutes, "type": kind,
        "people": people, "depends_on": list(previous),
    }


@pytest.mark.parametrize("path", CASES, ids=lambda path: path.stem)
def test_rf04_reparte_todos_los_casos(path: Path) -> None:
    case = json.loads(path.read_text(encoding="utf-8"))
    data = case["input"]
    assert allocate_activities(**data, minutes_per_person=data["capacity"]) == case["expected"]


def test_rn02_rf06_respeta_ambos_topes_diarios():
    capacity = {"area-a": {DAY_1: 120, DAY_2: 60, DAY_3: 120}}
    orders = {"normal": {"priority": "normal", "due_date": DAY_3}}
    activities = {"a": _activity(minutes=65, people=2, kind="batch")}

    result = allocate_activities(
        capacity, orders, activities, minutes_per_person={"area-a": {DAY_1: 20, DAY_2: 40, DAY_3: 60}},
    )

    assert result == {"allocation": {"a": {DAY_1: 20, DAY_2: 30, DAY_3: 15}}, "warnings": []}


@pytest.mark.parametrize("after_due", [10, 30])
def test_rn07_reparte_despues_de_la_entrega_y_avisa(after_due):
    capacity = {"area-a": {DAY_1: 60, DAY_2: after_due}}
    orders = {"normal": {"priority": "normal", "due_date": DAY_1}}
    activities = {"a": _activity(minutes=90)}

    result = allocate_activities(capacity, orders, activities, minutes_per_person=capacity)

    warnings = [{"code": "late", "activity": "a", "late_minutes": after_due}]
    if after_due < 30:
        warnings.append({"code": "insufficient_capacity", "activity": "a", "remaining_minutes": 30 - after_due})
    assert result == {"allocation": {"a": {DAY_1: 60, DAY_2: after_due}}, "warnings": warnings}


def test_rn05_una_urgente_adelanta_todas_sus_previas_normales():
    capacity = {"area-a": {DAY_1: 60, DAY_2: 60}, "area-b": {DAY_2: 60, DAY_3: 60}}
    orders = {
        "normal": {"priority": "normal", "due_date": DAY_2},
        "previous": {"priority": "normal", "due_date": DAY_3},
        "urgent": {"priority": "urgent", "due_date": DAY_3},
    }
    activities = {
        "a": _activity(),
        "root": _activity(order="previous"),
        "middle": _activity(order="previous", area="area-b", previous=("root",)),
        "urgent": _activity(order="urgent", area="area-b", previous=("middle",)),
    }

    result = allocate_activities(capacity, orders, activities, minutes_per_person=capacity)

    assert result == {
        "allocation": {"root": {DAY_1: 60}, "middle": {DAY_2: 60}, "urgent": {DAY_3: 60}, "a": {DAY_2: 60}},
        "warnings": [],
    }


@pytest.mark.parametrize(("options", "start"), [({}, DAY_3), ({"same_day_start": True}, DAY_2)])
def test_rn03_same_day_start_usa_el_dia_en_que_termina_la_previa(options, start):
    capacity = {"area-a": {DAY_1: 30, DAY_2: 30}, "area-b": {DAY_1: 60, DAY_2: 60, DAY_3: 60}}
    orders = {"normal": {"priority": "normal", "due_date": DAY_3}}
    activities = {"a": _activity(), "b": _activity(area="area-b", previous=("a",))}

    result = allocate_activities(capacity, orders, activities, minutes_per_person=capacity, **options)

    assert result == {"allocation": {"a": {DAY_1: 30, DAY_2: 30}, "b": {start: 60}}, "warnings": []}


def test_rn03_una_previa_incompleta_bloquea_la_cadena():
    capacity = {"area-a": {DAY_1: 30}, "area-b": {DAY_2: 60, DAY_3: 60}}
    orders = {"normal": {"priority": "normal", "due_date": DAY_3}}
    activities = {
        "a": _activity(),
        "b": _activity(area="area-b", previous=("a",)),
        "c": _activity(area="area-b", previous=("b",)),
    }

    result = allocate_activities(capacity, orders, activities, minutes_per_person=capacity)

    assert result == {
        "allocation": {"a": {DAY_1: 30}},
        "warnings": [
            {"code": "insufficient_capacity", "activity": "a", "remaining_minutes": 30},
            {"code": "dependency_incomplete", "activity": "b"},
            {"code": "dependency_incomplete", "activity": "c"},
        ],
    }


def test_rf04_rf05_reparto_determinista_por_prioridad_entrega_e_id():
    capacity = {"area-a": {DAY_2: 60, DAY_1: 60}}
    orders = {
        "normal": {"priority": "normal", "due_date": DAY_1},
        "later": {"priority": "normal", "due_date": DAY_2},
        "urgent": {"priority": "urgent", "due_date": DAY_2},
    }
    activities = {"z": _activity(), "a": _activity(order="later"), "b": _activity(order="urgent"), "c": _activity()}
    original = deepcopy((capacity, orders, activities))

    first = allocate_activities(capacity, orders, activities, minutes_per_person=capacity)
    reordered_capacity = {"area-a": dict(reversed(capacity["area-a"].items()))}
    second = allocate_activities(
        reordered_capacity, dict(reversed(orders.items())), dict(reversed(activities.items())),
        minutes_per_person=reordered_capacity,
    )

    assert (capacity, orders, activities) == original
    assert json.dumps(first) == json.dumps(second)
    assert first == {
        "allocation": {"b": {DAY_1: 60}, "c": {DAY_2: 60}},
        "warnings": [
            {"code": "late", "activity": "c", "late_minutes": 60},
            {"code": "insufficient_capacity", "activity": "z", "remaining_minutes": 60},
            {"code": "insufficient_capacity", "activity": "a", "remaining_minutes": 60},
        ],
    }


@pytest.mark.parametrize(
    ("field", "value", "message"),
    [
        ("area", "unknown", "área desconocida"),
        ("order", "unknown", "pedido desconocido"),
        ("people", 0, "people"),
        ("total_minutes", True, "total_minutes"),
        ("type", "unknown", "type"),
        ("depends_on", ["unknown"], "dependencia desconocida"),
    ],
)
def test_rf04_rf06_rechaza_actividades_invalidas(field, value, message):
    capacity = {"area-a": {DAY_1: 60}}
    orders = {"normal": {"priority": "normal", "due_date": DAY_1}}
    activities = {"a": _activity() | {field: value}}

    with pytest.raises(ValueError, match=message):
        allocate_activities(capacity, orders, activities, minutes_per_person=capacity)


def test_rn02_rechaza_capacidad_sin_tope_por_persona():
    with pytest.raises(ValueError, match="Falta minutes_per_person"):
        allocate_activities({"area-a": {DAY_1: 60}}, {}, {}, minutes_per_person={})
