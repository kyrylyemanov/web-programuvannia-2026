'use strict';

(() => {
  const levels = [42, 55, 61, 78, 83, 67, 49, 72, 91, 58, 64, 76, 53, 47, 88, 69, 74, 82, 95, 51, 71, -1, 85, 63, 79, 39, 141, 86];
  const warning = 70;
  const critical = 85;

  // Декларація, функціональний вираз і стрілкові функції.
  const isValid = level => Number.isFinite(level) && level >= 30 && level <= 130;
  const category = (level, warn, crit) => level <= warn ? 'safe' : level <= crit ? 'warning' : 'critical';
  const findFirstCritical = function (values, crit) {
    let found = null;
    for (let i = 0; i < values.length; i++) {
      if (isValid(values[i]) && values[i] > crit) {
        found = { value: values[i], position: i + 1 };
        break;
      }
    }
    return found;
  };

  function summarize(values, warn, crit) {
    let valid = 0, sum = 0, min = null, max = null, position = 0;
    const counts = { safe: 0, warning: 0, critical: 0 };
    const invalid = [];
    for (const value of values) {
      position++;
      if (!isValid(value)) {
        invalid.push({ position, value });
        continue;
      }
      valid++;
      sum += value;
      if (min === null || value < min) min = value;
      if (max === null || value > max) max = value;
      counts[category(value, warn, crit)]++;
    }
    return { total: values.length, valid, invalidCount: invalid.length, sum, average: valid ? sum / valid : null, min, max, counts, invalid };
  }

  function detectRecovery(values, firstCritical, warn) {
    if (firstCritical === null) return null;
    let index = firstCritical.position, consecutive = 0;
    while (index < values.length) {
      const value = values[index];
      if (isValid(value) && value <= warn) consecutive++;
      else consecutive = 0;
      if (consecutive === 3) return { value, position: index + 1 };
      index++;
    }
    return null;
  }

  function findFirstValid(values) {
    if (values.length === 0) return null;
    let index = 0;
    do {
      const value = values[index];
      if (isValid(value)) return { value, position: index + 1 };
      index++;
    } while (index < values.length);
    return null;
  }

  function analyze(values, warn, crit, callback) {
    const firstCritical = findFirstCritical(values, crit);
    const result = {
      ...summarize(values, warn, crit),
      firstCritical,
      recovery: detectRecovery(values, firstCritical, warn),
      firstValid: findFirstValid(values)
    };
    callback(result); // Виклик синхронний: до завершення analyze.
    return result;
  }

  function printReport(result) {
    console.group('Акустична варта · аналіз рівнів шуму');
    console.table([{ 'Усього': result.total, 'Валідні': result.valid, 'Невалідні': result.invalidCount, 'Сума': result.sum, 'Середнє, дБА': result.average === null ? null : Number(result.average.toFixed(2)), 'Мін., дБА': result.min, 'Макс., дБА': result.max }]);
    console.table([{ 'Безпечні': result.counts.safe, 'Попередження': result.counts.warning, 'Критичні': result.counts.critical }]);
    console.info('Перший валідний:', result.firstValid ? `${result.firstValid.value} дБА, позиція ${result.firstValid.position}` : 'немає');
    console.info('Перший критичний:', result.firstCritical ? `${result.firstCritical.value} дБА, позиція ${result.firstCritical.position}` : 'немає');
    console.info('Стабілізація:', result.recovery ? `${result.recovery.value} дБА, позиція ${result.recovery.position}` : 'не зафіксована');
    for (const sample of result.invalid) console.warn(`Невалідне значення: ${sample.value} дБА, позиція ${sample.position}`);
    console.groupEnd();
  }

  function verify() {
    const check = (test, condition) => {
      if (!condition) throw new Error(`Не пройдено: ${test}`);
      console.info(`PASS · ${test}`);
    };

    console.group('Тести алгоритмів');
    let callbackCount = 0;
    const inspect = result => {
      callbackCount++;
      check('callback викликано синхронно', result.total === 28);
    };
    const base = analyze(levels, warning, critical, inspect);
    check('основний набір: 28 / 26 / 2, категорії 13 / 9 / 4', callbackCount === 1 &&
      base.total === 28 && base.valid === 26 && base.invalidCount === 2 &&
      base.counts.safe === 13 && base.counts.warning === 9 && base.counts.critical === 4);
    check('середнє 68.38; мінімум 39; максимум 95; перший критичний 91 на позиції 9',
      base.average.toFixed(2) === '68.38' && base.min === 39 && base.max === 95 &&
      base.firstCritical?.value === 91 && base.firstCritical?.position === 9 &&
      base.firstValid?.position === 1 && base.firstValid?.value === 42 &&
      base.invalid[0].position === 22 && base.invalid[1].position === 27 && base.recovery === null);
    const run = samples => analyze(samples, warning, critical, () => {});
    const empty = run([]);
    check('порожній масив: немає статистики або позицій', empty.total === 0 &&
      empty.firstValid === null && empty.firstCritical === null && empty.recovery === null &&
      empty.min === null && empty.max === null && empty.average === null);
    const invalidOnly = run([-1, 141]);
    check('[-1, 141]: нуль валідних, min/max/average = null',
      invalidOnly.valid === 0 && invalidOnly.invalidCount === 2 && invalidOnly.min === null &&
      invalidOnly.max === null && invalidOnly.average === null && invalidOnly.firstValid === null);
    const bounds = run([70, 85, 86]);
    check('[70, 85, 86]: безпечне, попередження, критичне',
      bounds.counts.safe === 1 && bounds.counts.warning === 1 && bounds.counts.critical === 1 &&
      bounds.firstCritical?.position === 3 && bounds.recovery === null);
    const interrupted = run([90, 55, 60, 72, 65, 66, -1, 70, 69, 67]);
    check('високий/невалідний рівні скидають лічильник; стабілізація на позиції 10',
      interrupted.recovery?.position === 10 && interrupted.recovery?.value === 67);
    const finite = run([NaN, Infinity, 29, 30, 130, 131]);
    check('допустимі межі 30 та 130; NaN і Infinity відкинуто',
      finite.valid === 2 && finite.min === 30 && finite.max === 130 && finite.firstValid?.position === 4);
    console.groupEnd();

    console.group('Hoisting і TDZ · окремий тест');
    check('декларація доступна перед означенням', declaredLater() === 'доступна');
    function declaredLater() { return 'доступна'; }
    let tdzCaught = false;
    try {
      laterExpression();
    } catch (error) {
      tdzCaught = error instanceof ReferenceError;
    }
    const laterExpression = () => 'тепер доступна';
    check('TDZ: спіймано ReferenceError; після ініціалізації виклик працює',
      tdzCaught && laterExpression() === 'тепер доступна');
    console.groupEnd();
  }

  analyze(levels, warning, critical, printReport);
  verify();
})();
