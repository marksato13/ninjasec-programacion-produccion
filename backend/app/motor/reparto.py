from collections.abc import Mapping, Set
from dataclasses import dataclass
from datetime import date
from graphlib import CycleError, TopologicalSorter
from heapq import heappop, heappush
from typing import TypedDict


class _AllocationResult(TypedDict):
    allocation: dict[str, dict[str, int]]
    warnings: list[dict[str, str | int]]


@dataclass(frozen=True)
class _Activity:
    area: str
    people: int
    duration: int
    depends_on: list[str]
    due_date: date
    urgent: bool


def allocate_activities(
    capacity: Mapping[str, Mapping[str, int]],
    orders: Mapping[str, Mapping[str, object]],
    activities: Mapping[str, Mapping[str, object]],
    *,
    minutes_per_person: Mapping[str, Mapping[str, int]],
    same_day_start: bool = False,
) -> _AllocationResult:
    """Reparte duración por actividad y fecha ISO con los topes diarios indicados.

    Las fechas con capacidad positiva requieren un tope por persona explícito.
    El aviso late cuenta solo los minutos asignados después de la entrega.
    Las previas heredan la urgencia y conservan su fecha de entrega y su ID.
    """
    if type(same_day_start) is not bool:
        raise ValueError("same_day_start debe ser booleano")
    remaining_capacity = _calendar(capacity, "capacity")
    limits = _calendar(minutes_per_person, "minutes_per_person")
    for area, days in remaining_capacity.items():
        for day, minutes in days.items():
            if minutes and day not in limits.get(area, {}):
                raise ValueError(f"Falta minutes_per_person para el área {area!r} el {day}")

    jobs = _activities(activities, _orders(orders), remaining_capacity.keys())
    dependencies = {activity_id: job.depends_on for activity_id, job in jobs.items()}
    sorter = TopologicalSorter(dependencies)
    try:
        sorter.prepare()
    except CycleError:
        return {"allocation": {}, "warnings": [{"code": "dependency_cycle"}]}

    urgent: set[str] = set()
    pending = [activity_id for activity_id, job in jobs.items() if job.urgent]
    while pending:
        activity_id = pending.pop()
        if activity_id not in urgent:
            urgent.add(activity_id)
            pending.extend(dependencies[activity_id])

    ready: list[tuple[bool, date, str]] = []
    days_by_area = {area: sorted(days) for area, days in remaining_capacity.items()}
    allocation: dict[str, dict[str, int]] = {}
    warnings: list[dict[str, str | int]] = []
    finished: dict[str, date] = {}
    while sorter.is_active():
        for activity_id in sorter.get_ready():
            heappush(ready, (activity_id not in urgent, jobs[activity_id].due_date, activity_id))
        _, _, activity_id = heappop(ready)
        sorter.done(activity_id)
        job = jobs[activity_id]
        if any(previous not in finished for previous in job.depends_on):
            warnings.append({"code": "dependency_incomplete", "activity": activity_id})
            continue

        last_previous_day = max((finished[previous] for previous in job.depends_on), default=None)
        remaining = job.duration
        late = 0
        area_capacity = remaining_capacity[job.area]
        area_limits = limits.get(job.area, {})
        for day in days_by_area[job.area]:
            if last_previous_day is not None and (
                day < last_previous_day or (day == last_previous_day and not same_day_start)
            ):
                continue
            minutes = min(remaining, area_capacity[day] // job.people, area_limits.get(day, 0))
            if not minutes:
                continue
            area_capacity[day] -= minutes * job.people
            allocation.setdefault(activity_id, {})[day.isoformat()] = minutes
            remaining -= minutes
            if day > job.due_date:
                late += minutes
            if not remaining:
                finished[activity_id] = day
                break

        if late:
            warnings.append({"code": "late", "activity": activity_id, "late_minutes": late})
        if remaining:
            warnings.append({
                "code": "insufficient_capacity", "activity": activity_id, "remaining_minutes": remaining,
            })

    return {"allocation": allocation, "warnings": warnings}


def _mapping(value: object, label: str) -> Mapping[str, object]:
    if not isinstance(value, Mapping) or any(not isinstance(key, str) or not key.strip() for key in value):
        raise ValueError(f"{label} debe ser un diccionario con claves de texto no vacías")
    return value


def _date(value: object, label: str) -> date:
    if isinstance(value, str):
        try:
            day = date.fromisoformat(value)
        except ValueError:
            pass
        else:
            if day.isoformat() == value:
                return day
    raise ValueError(f"{label} debe ser una fecha válida con formato AAAA-MM-DD: {value!r}")


def _integer(value: object, label: str, minimum: int) -> int:
    if type(value) is not int or value < minimum:
        raise ValueError(f"{label} debe ser un entero mayor o igual a {minimum}")
    return value


def _calendar(data: object, label: str) -> dict[str, dict[date, int]]:
    result = {}
    for area, days in _mapping(data, label).items():
        area_label = f"{label}[{area!r}]"
        result[area] = {
            _date(day, area_label): _integer(minutes, f"{area_label}[{day!r}]", 0)
            for day, minutes in _mapping(days, area_label).items()
        }
    return result


def _orders(data: object) -> dict[str, tuple[date, bool]]:
    result = {}
    for order_id, record in _mapping(data, "orders").items():
        label = f"El pedido {order_id!r}"
        order = _mapping(record, label)
        priority = order.get("priority")
        if priority not in ("urgent", "normal"):
            raise ValueError(f"{label} debe tener priority urgent o normal")
        result[order_id] = _date(order.get("due_date"), f"{label}, due_date"), priority == "urgent"
    return result


def _activities(
    data: object, orders: Mapping[str, tuple[date, bool]], areas: Set[str],
) -> dict[str, _Activity]:
    records = _mapping(data, "activities")
    result = {}
    for activity_id, record in records.items():
        label = f"La actividad {activity_id!r}"
        activity = _mapping(record, label)
        order = activity.get("order")
        if not isinstance(order, str) or order not in orders:
            raise ValueError(f"{label} tiene un pedido desconocido: {order!r}")
        area = activity.get("area")
        if not isinstance(area, str) or area not in areas:
            raise ValueError(f"{label} tiene un área desconocida: {area!r}")
        kind = activity.get("type")
        if kind not in ("unit", "batch"):
            raise ValueError(f"{label} debe tener type unit o batch")
        people = _integer(activity.get("people"), f"{label}, people", 1)
        total = _integer(activity.get("total_minutes"), f"{label}, total_minutes", 1)
        previous = activity.get("depends_on")
        if not isinstance(previous, list):
            raise ValueError(f"{label} debe tener una lista en depends_on")
        for prerequisite in previous:
            if not isinstance(prerequisite, str) or prerequisite not in records:
                raise ValueError(f"{label} tiene una dependencia desconocida: {prerequisite!r}")
        due_date, urgent = orders[order]
        duration = (total + people - 1) // people if kind == "unit" else total
        result[activity_id] = _Activity(area, people, duration, previous, due_date, urgent)
    return result
