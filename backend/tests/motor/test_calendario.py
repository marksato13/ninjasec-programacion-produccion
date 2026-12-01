from datetime import date, time

import pytest

from app.motor.calendario import available_minutes


def test_rn02_distribuye_capacidad_por_area_y_dia():
    friday = date(2026, 11, 27)
    saturday = date(2026, 11, 28)
    sunday = date(2026, 11, 29)

    result = available_minutes(
        friday,
        sunday,
        work_periods={
            4: [(time(13, 30), time(16)), (time(9), time(12, 30))],
            5: [(time(9), time(11, 30))],
        },
        holidays=set(),
        people_by_area={"corte": 3, "pulido": 1},
        overtime={},
    )

    assert result == {
        "corte": {friday: 1080, saturday: 450, sunday: 0},
        "pulido": {friday: 360, saturday: 150, sunday: 0},
    }


def test_rn07_cuenta_horas_extra_en_dias_habiles_y_feriados():
    monday = date(2026, 11, 23)
    tuesday = date(2026, 11, 24)
    wednesday = date(2026, 11, 25)
    shift = [(time(9), time(15))]

    result = available_minutes(
        monday,
        wednesday,
        work_periods={0: shift, 1: shift, 2: shift},
        holidays={tuesday, wednesday},
        people_by_area={"corte": 2, "pulido": 1},
        overtime={"corte": {monday: 45, tuesday: 75}},
    )

    assert result == {
        "corte": {monday: 765, tuesday: 75, wednesday: 0},
        "pulido": {monday: 360, tuesday: 0, wednesday: 0},
    }


@pytest.mark.parametrize(
    ("periods", "message"),
    [
        ([(time(10), time(9))], "inicio.*anterior.*fin"),
        ([(time(9), time(9))], "inicio.*anterior.*fin"),
        ([(time(10), time(12)), (time(9), time(11))], "solapan"),
    ],
)
def test_rn02_rechaza_tramos_invalidos(periods, message):
    monday = date(2026, 11, 23)

    with pytest.raises(ValueError, match=message):
        available_minutes(
            monday,
            monday,
            work_periods={0: periods},
            holidays=set(),
            people_by_area={"corte": 1},
            overtime={},
        )


def test_rn02_rechaza_personas_negativas():
    monday = date(2026, 11, 23)

    with pytest.raises(ValueError, match="corte.*negativa"):
        available_minutes(
            monday,
            monday,
            work_periods={},
            holidays=set(),
            people_by_area={"corte": -1},
            overtime={},
        )


def test_rn02_rechaza_rango_invertido():
    with pytest.raises(ValueError, match="inicio.*posterior.*fin"):
        available_minutes(
            date(2026, 11, 24),
            date(2026, 11, 23),
            work_periods={},
            holidays=set(),
            people_by_area={"corte": 1},
            overtime={},
        )


@pytest.mark.parametrize(("area", "extra", "message"), [("otra", 30, "desconocida"), ("corte", -30, "extra negativas")])
def test_rn07_rechaza_horas_extra_invalidas(area, extra, message):
    monday = date(2026, 11, 23)

    with pytest.raises(ValueError, match=message):
        available_minutes(
            monday,
            monday,
            work_periods={},
            holidays=set(),
            people_by_area={"corte": 1},
            overtime={area: {monday: extra}},
        )
