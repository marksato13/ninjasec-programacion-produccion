from fractions import Fraction

import pytest

from app.motor.carga import parse_activities

HEADERS = {
    "opp": "O.P.P.",
    "quantity": "Cantidad",
    "area": "Área",
    "activity": "Actividad",
    "minutes": "Minutos",
    "type": "Tipo",
}
HEADER = "\t".join(HEADERS.values())
ORDERS = {"P-01": 3, "P-02": 8}
AREAS = {"Área de Ensamble", "Pintura"}


def test_rn01_unit_retains_total_and_exact_minutes_per_unit():
    activities, errors = parse_activities(
        f"{HEADER}\nP-01\t3\tPintura\tAplicar base\t10\tunidad", HEADERS, ORDERS, AREAS
    )

    assert errors == []
    assert activities == [{
        "opp": "P-01",
        "quantity": 3,
        "area": "Pintura",
        "activity": "Aplicar base",
        "type": "unidad",
        "total_minutes": 10,
        "minutes_per_unit": Fraction(10, 3),
    }]
    assert type(activities[0]["total_minutes"]) is int


def test_rn01_lot_minutes_are_independent_of_quantity():
    text = (
        f"{HEADER}\n"
        "P-01\t3\tPintura\tPreparar equipo\t10\tlote\n"
        "P-02\t8\tPintura\tPreparar equipo\t10\tlote"
    )

    activities, errors = parse_activities(text, HEADERS, ORDERS, AREAS)

    assert errors == []
    assert [(row["quantity"], row["total_minutes"], row["minutes_per_unit"]) for row in activities] == [
        (3, 10, None),
        (8, 10, None),
    ]


def test_rf03_uses_supplied_headers_and_preserves_quoted_cells():
    headers = {**HEADERS, "opp": "Orden", "activity": "Descripción"}
    text = (
        "\r\n  DESCRIPCION \tTIPO\t ÁREA \t orden \tMINUTOS\tCantidad\r\n"
        '  "Unir\tlas piezas\r\ncon el soporte\r\n"  \t LOTE \t area  de  ENSÁMBLE \t P-01 \t 7 \t 3 \r\n'
        " \t \r\n"
        "Actividad posterior\tlote\tPintura\tP-02\t0\t8\r\n"
    )

    activities, errors = parse_activities(text, headers, ORDERS, AREAS)

    assert len(activities) == 1
    assert activities[0]["activity"] == "Unir\tlas piezas\r\ncon el soporte"
    assert activities[0]["area"] == "Área de Ensamble"
    assert activities[0]["opp"] == "P-01"
    assert errors == [{
        "row": 7, "column": 5, "header": "Minutos", "message": "Los minutos deben ser un entero positivo."
    }]


def test_rf03_reports_all_errors_and_only_loads_valid_rows():
    text = (
        f"{HEADER}\n"
        "\t0\tÁrea ajena\t \t-4\tturno\n"
        "P-99\t3\tPintura\tAplicar base\t10\tlote\n"
        "P-01\t8\tPintura\tAplicar base\t10\tlote\n"
        "P-02\t8\tPintura\tAplicar base\t10\tlote"
    )

    activities, errors = parse_activities(text, HEADERS, ORDERS, AREAS)

    assert [row["opp"] for row in activities] == ["P-02"]
    assert {(error["row"], error["column"], error["message"]) for error in errors} == {
        (2, 1, "La O.P.P. está vacía."),
        (2, 2, "La cantidad debe ser un entero positivo."),
        (2, 3, "El área no es válida."),
        (2, 4, "La actividad está vacía."),
        (2, 5, "Los minutos deben ser un entero positivo."),
        (2, 6, "El tipo debe ser unidad o lote."),
        (3, 1, "La O.P.P. es desconocida."),
        (4, 2, "La cantidad no coincide con la del pedido."),
    }


@pytest.mark.parametrize("value", ["", "-2", "0", "1.5", "2,0", "abc", "1_000"])
def test_rf03_quantity_and_minutes_must_be_positive_integers(value):
    activities, errors = parse_activities(
        f"{HEADER}\nP-01\t{value}\tPintura\tAplicar base\t{value}\tunidad", HEADERS, ORDERS, AREAS
    )

    assert activities == []
    assert [(error["row"], error["column"]) for error in errors] == [(2, 2), (2, 5)]


def test_rf03_reports_all_missing_headers():
    activities, errors = parse_activities(
        "\nO.P.P.\tCantidad\tÁrea\tActividad", HEADERS, ORDERS, AREAS
    )

    assert activities == []
    assert errors == [
        {"row": 2, "column": None, "header": "Minutos", "message": "Falta la columna."},
        {"row": 2, "column": None, "header": "Tipo", "message": "Falta la columna."},
    ]


def test_rf03_reports_duplicate_headers_at_both_columns():
    activities, errors = parse_activities(f"{HEADER}\t AREA ", HEADERS, ORDERS, AREAS)

    assert activities == []
    assert errors == [
        {"row": 1, "column": 3, "header": "Área", "message": "Cabecera repetida."},
        {"row": 1, "column": 7, "header": "Área", "message": "Cabecera repetida."},
    ]


def test_rf03_short_row_reports_missing_columns_and_invalid_cells():
    activities, errors = parse_activities(f"{HEADER}\nP-01\t8\tPintura", HEADERS, ORDERS, AREAS)

    assert activities == []
    assert {(error["row"], error["column"], error["header"]) for error in errors} == {
        (2, 2, "Cantidad"),
        (2, 4, "Actividad"),
        (2, 5, "Minutos"),
        (2, 6, "Tipo"),
    }
