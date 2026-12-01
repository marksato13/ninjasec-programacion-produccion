from collections.abc import Mapping, Sequence, Set
from datetime import date, time, timedelta


def available_minutes(
    start: date,
    end: date,
    *,
    work_periods: Mapping[int, Sequence[tuple[time, time]]],
    holidays: Set[date],
    people_by_area: Mapping[str, int],
    overtime: Mapping[str, Mapping[date, int]],
) -> dict[str, dict[date, int]]:
    """Devuelve minutos-persona por área y fecha, con ambos extremos incluidos.

    Los días de la semana van de 0 (lunes) a 6 (domingo). Los días sin tramos
    y los feriados solo reciben los minutos extra configurados por área y fecha.
    """
    if start > end:
        raise ValueError("La fecha de inicio es posterior a la fecha de fin")

    for area, people in people_by_area.items():
        if people < 0:
            raise ValueError(f"El área {area!r} tiene una cantidad de personas negativa")

    for area, extra_by_day in overtime.items():
        if area not in people_by_area:
            raise ValueError(f"Hay horas extra de un área desconocida: {area!r}")
        if any(extra < 0 for extra in extra_by_day.values()):
            raise ValueError(f"El área {area!r} tiene horas extra negativas")

    weekly_minutes = {}
    for weekday, periods in work_periods.items():
        if not 0 <= weekday <= 6:
            raise ValueError(f"El día de la semana {weekday} debe estar entre 0 y 6")

        minute_periods = sorted(
            (_clock_minutes(first), _clock_minutes(last)) for first, last in periods
        )
        total = previous_end = 0
        for first, last in minute_periods:
            if first >= last:
                raise ValueError(f"El inicio del tramo debe ser anterior al fin (día {weekday})")
            if first < previous_end:
                raise ValueError(f"Los tramos se solapan en el día {weekday}")
            total += last - first
            previous_end = last
        weekly_minutes[weekday] = total

    daily_minutes = {}
    for offset in range((end - start).days + 1):
        day = start + timedelta(days=offset)
        daily_minutes[day] = 0 if day in holidays else weekly_minutes.get(day.weekday(), 0)

    capacity = {}
    for area, people in people_by_area.items():
        extra_by_day = overtime.get(area, {})
        capacity[area] = {
            day: minutes * people + extra_by_day.get(day, 0)
            for day, minutes in daily_minutes.items()
        }
    return capacity


def _clock_minutes(value: time) -> int:
    if value.tzinfo is not None or value.second or value.microsecond:
        raise ValueError("Las horas de los tramos deben ser locales y con precisión de minutos")
    return value.hour * 60 + value.minute
