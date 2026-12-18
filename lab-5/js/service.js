'use strict';

(() => {
  const { NoiseSensor, MobileNoiseSensor, NoiseMeasurement } = window.AcousticDomain;

  class MonitoringSystem {
    #sensors=[];
    #measurements=[];

    addSensor(sensor) {
      if (!(sensor instanceof NoiseSensor)) throw new TypeError('Додайте об’єкт NoiseSensor');
      if (this.findSensorById(sensor.id)) return false;
      this.#sensors.push(sensor);
      return true;
    }
    findSensorById(id) {
      return this.#sensors.find(sensor => sensor.id===id) ?? null;
    }
    getSensors() {
      return [...this.#sensors];
    }
    getSensorsByDistrict(district) {
      return this.#sensors.filter(sensor => sensor.district===district);
    }
    getCriticalSensors() {
      return this.#sensors.filter(sensor => sensor.getStatus()==='critical');
    }
    getAverageNoiseLevel() {
      if (!this.#sensors.length) return null;
      const sum=this.#sensors.reduce((total,sensor) => total+sensor.noiseLevel,0);
      return sum/this.#sensors.length;
    }
    recordMeasurement(id,capturedAt) {
      const sensor=this.findSensorById(id);
      if (!sensor) return null;
      const sample=new NoiseMeasurement(sensor,capturedAt);
      this.#measurements.push(sample);
      return sample;
    }
    getMeasurements() {
      return [...this.#measurements];
    }
  }

  function createDemoSystem() {
    const system=new MonitoringSystem();
    const sensors=[
      new NoiseSensor('NS-01','Франківський','вул. Володимира Великого, 24',58),
      new NoiseSensor('NS-02','Франківський','вул. Наукова, 7',74),
      new MobileNoiseSensor('NS-03','Сихівський','просп. Червоної Калини, 62',83,'Сихів')
    ];
    for (const sensor of sensors) {
      system.addSensor(sensor);
      system.recordMeasurement(sensor.id,'2026-12-18T11:00:00+02:00');
    }
    return system;
  }

  window.AcousticService=Object.freeze({ MonitoringSystem,createDemoSystem });
})();
