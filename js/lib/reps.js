/** Parser target repetisi dan ringkasan rep aktual. Dipakai store, checklist, dan finish sheet. */

export function parseRepRange(reps) {
  const text = String(reps ?? '');
  if (/tahan|kontraksi|detik kerja/i.test(text)) return null;
  const nums = text.match(/\d+/g)?.map(Number) ?? [];
  if (!nums.length) return null;
  const min = Math.max(1, nums[0]);
  const max = Math.max(min, nums[1] ?? min);
  return { min, max };
}

/** Opsi cepat 5 angka: cukup untuk thumb di 320px tanpa scroll horizontal. */
export function quickRepValues(reps) {
  const range = parseRepRange(reps);
  if (!range) return [];
  if (range.max === range.min) {
    return [range.min - 2, range.min - 1, range.min, range.min + 1, range.min + 2]
      .map((value) => Math.max(1, value))
      .filter((value, index, all) => all.indexOf(value) === index);
  }
  if (range.max - range.min <= 4) {
    const values = [];
    for (let value = range.min; value <= range.max; value += 1) values.push(value);
    return values;
  }
  return [...new Set([range.min, range.min + 1, range.min + 2, range.max - 1, range.max])];
}

export function summarizeActual(units = [], actual = {}) {
  const entries = units
    .filter((unit) => unit.min != null)
    .map((unit) => ({
      unitId: unit.id,
      exerciseId: unit.exerciseId,
      exerciseName: unit.exerciseName ?? '',
      index: unit.index,
      label: unit.label,
      min: unit.min,
      max: unit.max,
      value: Number.isFinite(Number(actual?.[unit.id])) && actual?.[unit.id] !== '' ? Number(actual[unit.id]) : null,
    }));
  const logged = entries.filter((entry) => entry.value != null);
  const hits = logged.filter((entry) => entry.value >= entry.min);
  const below = logged.filter((entry) => entry.value < entry.min);
  return {
    total: entries.length,
    logged: logged.length,
    hits: hits.length,
    below: below.length,
    best: logged.length ? Math.max(...logged.map((entry) => entry.value)) : null,
    average: logged.length ? Math.round(logged.reduce((sum, entry) => sum + entry.value, 0) / logged.length) : null,
    entries,
  };
}

export function actualSuggestion(summary, nextLabel) {
  if (!summary.logged) return null;
  if (summary.below === summary.logged) {
    return `Fase ditutup. Terbaik ${summary.best} rep dari ${summary.logged} set. ${nextLabel}: ulangi target, mulai dari set terbaik ${summary.best} rep.`;
  }
  if (summary.below > 0) {
    return `Fase ditutup. ${summary.hits}/${summary.logged} set mencapai minimum, terbaik ${summary.best} rep. ${nextLabel}: tambah 1 rep hanya di set yang sudah rapi.`;
  }
  return `Fase penuh. Semua ${summary.logged} set lolos minimum, rata-rata ${summary.average} rep. ${nextLabel}: naik 1 repetisi, variasi lain ditahan.`;
}
