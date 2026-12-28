// Cierre del capítulo II: la Fortaleza del Consejo, el título, la revelación y el monólogo.

// El monólogo es el de la historia; la última frase depende de cómo mandó Mara.
const monologueLines = () => {
  const punished = Object.values(state.clan?.orders || {}).filter(choice => choice === 'punish').length;
  return [
    'Cuando di la orden, me miraron de otra manera. Dejaron de reírse. Por fin parecía que me escuchaban.',
    'Eso era lo que quería, ¿verdad? Que obedecieran. Que pudiéramos continuar. Que nadie echara a perder la misión.',
    'Pero cuando llegó el grito, sentí algo más. Me gustó saber que había ocurrido porque yo lo había ordenado. Durante un instante quise conservar esa sensación.',
    'Podría decir que fueron ellos quienes me enseñaron. Que aquí respetan estas cosas. Pero la orden salió de mí. Y lo que sentí también.',
    'Tengo que hablarlo con mi maestro. Con los dos. Aunque no sé cómo voy a decírselo al del bosque. Me enseñó a escuchar a una criatura antes de decidir qué hacer con ella. ¿Cómo le cuento que una parte de mí no quería escuchar, sino que gritara?',
    'Me da miedo que me mire de otra manera. Me da más miedo acostumbrarme y dejar de necesitar contárselo.',
    punished ? 'Y volví a hacerlo. Esa vez ya sabía lo que iba a sentir.' : 'Después no volví a castigar. Sigo pensando en la primera vez.'
  ].map(text => ['', text]);
};

Object.assign(SCENES, {
  council: { title: 'La Fortaleza del Consejo', lines: [
    ['Portavoz del Consejo', 'Tres puertas te han dejado pasar. Ninguna porque quisiera.'],
    ['Mara', 'Entonces abrid la cuarta vosotros.'],
    ['Portavoz del Consejo', 'Aquí las cosas no se piden.']
  ] },
  recognition: { title: 'El reconocimiento', lines: [
    ['', 'Los jefes de los cuatro castillos se ponen en pie, uno detrás de otro. Nadie ríe.'],
    ['Jefa de los Corrales', 'Nos has vencido a cada uno en su casa. Eres una gran guerrera.'],
    ['Portavoz del Consejo', 'Desde hoy eres señora de clan. Respondemos ante ti, y tú respondes por los que te siguen.'],
    ['Mara', 'Acepto.']
  ] },
  revelation: { title: 'Lo que sabían los clanes', lines: [
    ['Portavoz del Consejo', 'No encuentras a tu elfo porque ya no está en ninguno de nuestros castillos. El brujo se llevó a los cautivos. También a quien vino por ellos.'],
    ['Mara', '¿Lo dejasteis llevárselos?'],
    ['Portavoz del Consejo', 'Vino a buscar a los suyos y no pudo imponerse a la horda. Están en otro enclave, dentro de nuestras tierras. Te daremos el camino.']
  ] },
  monologue: { title: 'Esa noche', portrait: 'Mara', get lines() { return monologueLines(); } }
});

Object.assign(encounterFlags, { council: 'councilTaken' });
enemyGarrisons.council = factionEncounter('orc', [['bonebreakers', 15], ['warArchers', 17], ['boarRiders', 7], ['raiders', 24]]);
rewards.council = { gold: 800, text: 'La Fortaleza del Consejo es tuya. Los jefes de los clanes piden reunirse.' };

// La ceremonia: el título, la revelación y la noche de Mara.
function crownMara() {
  const clan = normalizeClan();
  clan.title = true;
  clan.morale = Math.min(3, Math.max(1, clan.morale + 1));
  state.flags.chapterTwoComplete = true;
  state.flags.pendingEnding = true;
}
function openChapterTwoEnding() {
  if (!state.flags.pendingEnding) return;
  showStory({
    eyebrow: 'CAPÍTULO II · CIERRE',
    title: 'Señora de clan',
    text: 'El consejero vive, cautivo con los elfos en manos del brujo. Mara tiene ahora ejército y nombre para ir a buscarlo, pero todavía no sabe para qué los quiere el brujo. Tus tropas del clan obedecen: su moral sube. Ya puedes ordenar obras en tus castillos sin estar allí.',
    label: 'PRÓXIMO CAPÍTULO · EN PREPARACIÓN', next: 'La voz que queda', button: 'Volver al mapa'
  });
  for (const scene of ['recognition', 'revelation', 'monologue']) playScene(scene);
}
function syncEnding() {
  if (state.chapter !== 2 || !state.flags.chapterTwoComplete) return;
  locations['23,4'] = { name: 'Camino del brujo', type: 'closed', description: 'Por aquí se llevaron a los cautivos. Seguirlos es el capítulo III, todavía en preparación.' };
}
