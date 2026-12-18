'use strict';

(() => {
  const thresholds = Object.freeze({ normalMax:55, warningMax:70 });
  const statusLabels = Object.freeze({ normal:'Нормальний', warning:'Попередження', critical:'Критичний' });

  class NoiseSensor {
    constructor(id, district, address, level) {
      if (![id,district,address].every(value => typeof value==='string' && value.trim())) {
        throw new TypeError('Потрібні ідентифікатор, район і адреса');
      }
      this.id=id.trim();
      this.district=district.trim();
      this.address=address.trim();
      this.updateNoiseLevel(level);
    }
    static isValidLevel(level) {
      return Number.isFinite(level) && level >= 30 && level <= 130;
    }
    updateNoiseLevel(level) {
      if (!NoiseSensor.isValidLevel(level)) throw new RangeError('Рівень шуму має бути від 30 до 130 дБА');
      this.noiseLevel=level;
      return this.noiseLevel;
    }
    getStatus() {
      if (this.noiseLevel <= thresholds.normalMax) return 'normal';
      if (this.noiseLevel <= thresholds.warningMax) return 'warning';
      return 'critical';
    }
    getSource() {
      return 'Стаціонарний пост';
    }
  }

  class MobileNoiseSensor extends NoiseSensor {
    constructor(id,district,address,level,route) {
      super(id,district,address,level);
      if (typeof route !== 'string' || !route.trim()) throw new TypeError('Потрібна назва маршруту');
      this.route=route.trim();
    }
    getSource() {
      return `Мобільний пост · ${this.route}`;
    }
  }

  class NoiseMeasurement {
    constructor(sensor, capturedAt) {
      if (!(sensor instanceof NoiseSensor)) throw new TypeError('Потрібен датчик');
      if (typeof capturedAt !== 'string' || !Number.isFinite(Date.parse(capturedAt))) throw new TypeError('Потрібні дата й час');
      this.sensor=sensor;
      this.level=sensor.noiseLevel;
      this.status=sensor.getStatus();
      this.capturedAt=capturedAt;
      Object.freeze(this);
    }
  }

  window.AcousticDomain=Object.freeze({ NoiseSensor, MobileNoiseSensor, NoiseMeasurement, thresholds, statusLabels });
})();
