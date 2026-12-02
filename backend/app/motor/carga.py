import csv
import unicodedata
from collections.abc import Iterable, Iterator, Mapping
from fractions import Fraction
from io import StringIO

Activity = dict[str, str | int | Fraction | None]
RowError = dict[str, str | int | None]


def _normalize(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", " ".join(text.casefold().split()))
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def _rows(text: str) -> Iterator[tuple[int, list[str]]]:
    reader = csv.reader(StringIO(text, newline=""), delimiter="\t", skipinitialspace=True)
    row_number = 1
    for cells in reader:
        if any(cell.strip() for cell in cells):
            yield row_number, cells
        row_number = reader.line_num + 1


def _positive_int(text: str) -> int | None:
    text = text.strip()
    if not text.removeprefix("+").isdecimal():
        return None
    try:
        number = int(text)
    except ValueError:
        return None
    return number if number > 0 else None


def parse_activities(
    text: str,
    headers: Mapping[str, str],
    order_quantities: Mapping[str, int],
    valid_areas: Iterable[str],
) -> tuple[list[Activity], list[RowError]]:
    """Lee actividades de un pegado tabulado y acumula los errores.

    headers asocia opp, quantity, area, activity, minutes y type con las
    cabeceras del Excel. Las coordenadas empiezan en 1 y row indica la
    primera línea física de la fila. Si falta una cabecera, column es None.
    """
    rows = _rows(text)
    header_row, header = next(rows, (1, []))
    normalized_header = [_normalize(cell) for cell in header]
    positions: dict[str, int] = {}
    errors: list[RowError] = []
    for field in ("opp", "quantity", "area", "activity", "minutes", "type"):
        name = headers[field]
        key = _normalize(name)
        matches = [index for index, cell in enumerate(normalized_header) if cell == key]
        if len(matches) == 1:
            positions[field] = matches[0]
        elif not matches:
            errors.append({"row": header_row, "column": None, "header": name, "message": "Falta la columna."})
        else:
            for index in matches:
                errors.append({"row": header_row, "column": index + 1, "header": name, "message": "Cabecera repetida."})
    if errors:
        return [], errors

    areas = {_normalize(area): area for area in valid_areas}
    activities: list[Activity] = []
    for row, cells in rows:
        values = {field: cells[index] for field, index in positions.items() if index < len(cells)}
        issues = {field: "Falta la columna en esta fila." for field in positions if field not in values}

        opp = values.get("opp", "").strip()
        expected_quantity = order_quantities.get(opp) if opp else None
        if "opp" in values:
            if not opp:
                issues["opp"] = "La O.P.P. está vacía."
            elif expected_quantity is None:
                issues["opp"] = "La O.P.P. es desconocida."

        quantity = _positive_int(values.get("quantity", ""))
        if "quantity" in values:
            if quantity is None:
                issues["quantity"] = "La cantidad debe ser un entero positivo."
            elif expected_quantity is not None and quantity != expected_quantity:
                issues["quantity"] = "La cantidad no coincide con la del pedido."

        area = areas.get(_normalize(values.get("area", "")))
        if "area" in values and not area:
            issues["area"] = "El área no es válida."

        if "activity" in values and not values["activity"].strip():
            issues["activity"] = "La actividad está vacía."

        minutes = _positive_int(values.get("minutes", ""))
        if "minutes" in values and minutes is None:
            issues["minutes"] = "Los minutos deben ser un entero positivo."

        kind = values.get("type", "").strip().casefold()
        if "type" in values and kind not in ("unidad", "lote"):
            issues["type"] = "El tipo debe ser unidad o lote."

        if issues:
            errors.extend(
                {"row": row, "column": positions[field] + 1, "header": headers[field], "message": message}
                for field, message in issues.items()
            )
            continue

        assert quantity is not None and minutes is not None and area is not None
        activities.append({
            "opp": opp,
            "quantity": quantity,
            "area": area,
            "activity": values["activity"].strip(),
            "type": kind,
            "total_minutes": minutes,
            "minutes_per_unit": Fraction(minutes, quantity) if kind == "unidad" else None,
        })

    return activities, errors
