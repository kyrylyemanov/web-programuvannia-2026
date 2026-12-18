'use strict';

(() => {
  const { statusLabels }=window.AcousticDomain;
  const system=window.AcousticService.createDemoSystem();
  const list=document.querySelector('#sensor-cards');
  const summary=document.querySelector('#sensor-summary');
  const district=document.querySelector('#sensor-district');
  const criticalOnly=document.querySelector('#sensor-critical');
  const fmt=new Intl.NumberFormat('uk-UA',{ minimumFractionDigits:2,maximumFractionDigits:2 });

  function element(tag,className,text) {
    const node=document.createElement(tag);
    if (className) node.className=className;
    node.textContent=text;
    return node;
  }

  function createCard(sensor) {
    const status=sensor.getStatus();
    const card=element('article',`sensor-card sensor-card--${status}`,'');
    card.append(
      element('h3','sensor-card__id',sensor.id),
      element('p','sensor-card__district',sensor.district),
      element('p','sensor-card__address',sensor.address),
      element('p','sensor-card__level',`${sensor.noiseLevel} дБА`),
      element('p','sensor-card__status',statusLabels[status]),
      element('p','sensor-card__source',sensor.getSource())
    );
    return card;
  }

  function selectSensors() {
    const selectedDistrict=district.value;
    const critical=criticalOnly.checked;
    return system.getSensors().filter(sensor =>
      (selectedDistrict==='' || sensor.district===selectedDistrict) &&
      (!critical || sensor.getStatus()==='critical')
    );
  }

  function render() {
    const sensors=selectSensors();
    list.replaceChildren(...sensors.map(createCard));
    const average=system.getAverageNoiseLevel();
    summary.textContent=sensors.length===0 ? 'За вибраними умовами датчиків немає.' :
      `Датчиків: ${sensors.length} · Середній рівень мережі: ${fmt.format(average)} дБА`;
  }

  district.addEventListener('change',render);
  criticalOnly.addEventListener('change',render);
  window.AcousticUI=Object.freeze({ system,render });
  render();
})();
