'use strict';

(() => {
  const { statusLabels }=window.AcousticDomain;
  const system=window.AcousticService.createDemoSystem();
  const list=document.querySelector('#sensor-cards');
  const summary=document.querySelector('#sensor-summary');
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

  function render(sensors=system.getSensors()) {
    list.replaceChildren(...sensors.map(createCard));
    const average=system.getAverageNoiseLevel();
    summary.textContent=average===null ? 'Вимірювань ще немає.' :
      `Датчиків: ${sensors.length} · Середній рівень мережі: ${fmt.format(average)} дБА`;
  }

  window.AcousticUI=Object.freeze({ system,render });
  render();
})();
