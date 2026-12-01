from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, time
from typing import Literal, Protocol, cast

from .calendario import available_minutes
from .reparto import _AllocationResult, allocate_activities

ActivityKind = Literal["unit", "batch"]


@dataclass(frozen=True)
class Order:
    due_date: date
    priority: Literal["normal", "urgent"]


@dataclass(frozen=True)
class Activity:
    order: str
    area: str
    kind: ActivityKind
    total_minutes: int
    people: int
    depends_on: tuple[str, ...] = ()


@dataclass(frozen=True)
class ScheduleRequest:
    """Los extras son minutos-persona del área; los topes son por persona."""

    start: date
    end: date
    work_periods: Mapping[int, tuple[tuple[time, time], ...]]
    holidays: frozenset[date]
    people_by_area: Mapping[str, int]
    overtime: Mapping[str, Mapping[date, int]]
    minutes_per_person: Mapping[str, Mapping[date, int]]
    orders: Mapping[str, Order]
    activities: Mapping[str, Activity]
    same_day_start: bool


@dataclass(frozen=True)
class Assignment:
    activity: str
    day: date
    minutes: int


@dataclass(frozen=True)
class ScheduleWarning:
    code: str
    activity: str | None = None
    minutes: int | None = None


@dataclass(frozen=True)
class Schedule:
    allocation: tuple[Assignment, ...]
    warnings: tuple[ScheduleWarning, ...]


class _Allocator(Protocol):
    def __call__(
        self,
        capacity: Mapping[str, Mapping[str, int]],
        orders: Mapping[str, Mapping[str, object]],
        activities: Mapping[str, Mapping[str, object]],
        /,
        *,
        minutes_per_person: Mapping[str, Mapping[str, int]],
        same_day_start: bool,
    ) -> _AllocationResult: ...


def activity_kind(text: str) -> ActivityKind:
    """Traduce el tipo devuelto por la carga tabulada."""
    if isinstance(text, str):
        kind = text.strip().casefold()
        if kind == "unidad":
            return "unit"
        if kind == "lote":
            return "batch"
    raise ValueError("El tipo debe ser unidad o lote")


def _require_date(value: date) -> None:
    if type(value) is not date:
        raise ValueError(f"Se esperaba una fecha datetime.date: {value!r}")


def _iso_calendar(data: Mapping[str, Mapping[date, int]]) -> dict[str, dict[str, int]]:
    return {area: {day.isoformat(): minutes for day, minutes in days.items()} for area, days in data.items()}


def schedule_production(
    request: ScheduleRequest, *, allocate: _Allocator = allocate_activities,
) -> Schedule:
    """Calcula capacidad y reparto sin modificar el pedido ni sus colecciones.

    Los minutos de una actividad son el total de la línea para una persona,
    tal como sale de carga. El reparto calcula su duración con las personas asignadas.
    """
    _require_date(request.start)
    _require_date(request.end)
    for day in request.holidays:
        _require_date(day)
    for record in request.orders.values():
        _require_date(record.due_date)
    for calendar in (request.overtime, request.minutes_per_person):
        for days in calendar.values():
            for day in days:
                _require_date(day)
    if any(type(weekday) is not int for weekday in request.work_periods):
        raise ValueError("Los días de la semana deben ser enteros")
    if any(
        not isinstance(clock, time)
        for periods in request.work_periods.values() for period in periods for clock in period
    ):
        raise ValueError("Los tramos de trabajo deben usar horas datetime.time")
    if any(type(people) is not int for people in request.people_by_area.values()):
        raise ValueError("La cantidad de personas debe ser un entero")
    if any(type(minutes) is not int for days in request.overtime.values() for minutes in days.values()):
        raise ValueError("Los minutos extra deben ser enteros")

    capacity = available_minutes(
        request.start,
        request.end,
        work_periods=request.work_periods,
        holidays=request.holidays,
        people_by_area=request.people_by_area,
        overtime=request.overtime,
    )
    result = allocate(
        _iso_calendar(capacity),
        {
            order_id: {"due_date": order.due_date.isoformat(), "priority": order.priority}
            for order_id, order in request.orders.items()
        },
        {
            activity_id: {
                "order": activity.order,
                "area": activity.area,
                "type": activity.kind,
                "total_minutes": activity.total_minutes,
                "people": activity.people,
                "depends_on": list(activity.depends_on),
            }
            for activity_id, activity in request.activities.items()
        },
        minutes_per_person=_iso_calendar(request.minutes_per_person),
        same_day_start=request.same_day_start,
    )
    return Schedule(
        allocation=tuple(
            Assignment(activity, date.fromisoformat(day), minutes)
            for activity, days in result["allocation"].items()
            for day, minutes in days.items()
        ),
        warnings=tuple(
            ScheduleWarning(
                cast(str, warning["code"]),
                cast(str | None, warning.get("activity")),
                cast(int | None, warning.get("late_minutes", warning.get("remaining_minutes"))),
            )
            for warning in result["warnings"]
        ),
    )
