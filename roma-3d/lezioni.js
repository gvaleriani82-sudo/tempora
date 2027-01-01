// Collegamenti fra i luoghi della mappa e le lezioni di Tempora.
// L'indirizzo delle lezioni si cambia soltanto qui: {id} diventa l'id della lezione.
window.LEZIONE_URL = '../?lezione={id}';

window.LEZIONI = {
  titoli: {
    fondazione: 'La fondazione di Roma', galli: 'I Galli saccheggiano Roma', annibale: 'Annibale passa le Alpi',
    gracchi: 'I fratelli Gracchi', spartaco: 'La rivolta di Spartaco', cesare: 'Le Idi di marzo',
    augusto: 'Il primo imperatore', nerone: 'Nerone e l’incendio di Roma', dacia: 'Traiano conquista la Dacia',
    vallo: 'Il Vallo di Adriano', costantino: 'Costantino e il cristianesimo', valeriano: 'Un imperatore romano prigioniero dei Persiani'
  },
  // Solo legami che si trovano nel testo della lezione. Dove la lezione nomina la persona e non l'edificio, la frase lo fa capire.
  // Senza luogo sulla mappa: punica1, cartagine, pompei, adrianopoli, attila, augustolo.
  luoghi: {
    foro: [['galli', 'Dopo il sacco molti volevano lasciare Roma. Nel Foro un centurione ordinò: pianta qui l’insegna, qui staremo benissimo.'],
           ['fondazione', 'Sotto il Foro c’è un cimitero più antico di Romolo, di almeno due secoli.'],
           ['annibale', 'Si racconta che Annibale, vicino alle mura, mise all’asta per scherno le botteghe del Foro.']],
    campidoglio: [['galli', 'Su questo colle i Romani resistettero ai Galli. La storia delle oche la scrive Livio, più di tre secoli dopo.'],
                  ['gracchi', 'Nel 133 a.C. qui fu ucciso Tiberio Gracco, con più di trecento persone.']],
    palatino: [['fondazione', 'Su questo colle gli scavi hanno trovato capanne del nono e dell’ottavo secolo a.C.'],
               ['augusto', 'Sul Palatino Augusto dormì nella stessa camera per più di quarant’anni.']],
    circo: [['nerone', 'L’incendio del luglio 64 cominciò nelle botteghe del Circo Massimo.']],
    colosseo: [['nerone', 'Dove c’era il lago della Domus Aurea di Nerone, oggi c’è il Colosseo.']],
    traianoterme: [['nerone', 'La Domus Aurea andava dal Palatino all’Esquilino. Le terme ne coprirono una parte.']],
    claudio: [['nerone', 'Quando Claudio morì, Nerone aveva diciassette anni e diventò imperatore.']],
    castra: [['nerone', 'Nel 54 Nerone passò in un solo giorno dal campo dei pretoriani al senato.']],
    faonte: [['nerone', 'Il liberto Faonte nascose Nerone in una villa fuori città: lì l’imperatore si uccise, nel 68.']],
    pompeo: [['cesare', 'Il 15 marzo del 44 a.C. il Senato si riuniva nella Curia di Pompeo: lì fu ucciso Cesare.']],
    argentina: [['cesare', 'I resti della Curia di Pompeo, dove morì Cesare, sono alle spalle di questi templi.']],
    augusto: [['augusto', 'Augusto si vantava di aver trovato una Roma di mattoni, e di lasciarla di marmo.']],
    pantheon: [['augusto', 'Agrippa, il nome scritto sulla facciata, è il generale che vinse ad Azio per Ottaviano.']],
    traiano: [['dacia', 'La Colonna, in fondo a questo foro, racconta la guerra di Traiano contro i Daci.']],
    colonnatraiana: [['dacia', 'Il fregio racconta la conquista della Dacia in centocinquantacinque scene.']],
    mura: [['dacia', 'Aureliano, che costruì queste mura, è anche l’imperatore che lasciò la Dacia.']],
    adriano: [['vallo', 'L’imperatore sepolto qui è quello che nel 122 andò in Britannia e fece costruire il Vallo.']],
    arco: [['costantino', 'Sull’arco non c’è nessun simbolo cristiano: l’iscrizione parla di una divinità, senza dire quale.']],
    milvio: [['costantino', 'Il 28 ottobre 312 Massenzio cadde nel Tevere e annegò, mentre i suoi fuggivano verso il ponte.']],
    circomassenzio: [['costantino', 'Massenzio non voleva uscire da Roma: gli indovini gli avevano predetto la morte fuori città.']],
    massenzio: [['costantino', 'La lezione racconta la caduta di Massenzio, l’imperatore che cominciò questa basilica.']],
    cecilia: [['spartaco', 'Crasso, probabile suocero di Cecilia Metella, è il generale che sconfisse Spartaco.']],
    callisto: [['valeriano', 'Nel 257 Valeriano proibì ai cristiani di entrare nei loro cimiteri. Suo figlio Gallieno li restituì.']],
    villaada: [['fondazione', 'La leggenda del ratto delle Sabine comincia con una festa a cui Romolo invita i popoli vicini.']]
  }
};

// Che cosa è sicuro e che cosa è ipotesi, nelle schede dove la differenza conta. Fonti in FONTI.md.
window.CERTEZZE = {
  campidoglio: 'L’anno 509 a.C. viene dalla tradizione. Gli incendi e le ricostruzioni sono attestati.',
  circo: 'Le origini in età regia sono tradizione. La capienza è discussa: Dionigi dà 150.000 posti, Plinio 250.000.',
  colosseo: 'Date e misure sono sicure. La capienza è una stima, e gli studiosi non concordano.',
  palatino: 'I palazzi sono certi. L’aspetto dei piani alti, sulla mappa, è ipotetico.',
  caracalla: 'Le misure del recinto sono rilevate. Il numero dei bagnanti è una stima.',
  diocleziano: 'Le misure variano da una fonte all’altra. La capienza è una stima.',
  domiziano: 'La forma è sicura. La capienza no: le stime vanno da 15.000 a 30.000 spettatori.',
  adriano: 'Base e tamburo sono conservati. La parte alta e la quadriga sono ricostruzioni.',
  augustomaus: 'Diametro e data sono sicuri. L’aspetto della parte alta è discusso.',
  laterano: 'Il luogo e la caserma sottostante sono sicuri. L’anno della consacrazione è discusso: 318 o 324.',
  sanpietro: 'La data d’inizio è discussa. Nel 320 il cantiere era forse appena aperto, o non ancora cominciato.',
  elena: 'Basilica e mausoleo sono certi. Lo stato dei lavori nel 320 è un’ipotesi.',
  testaccio: 'L’origine è sicura. Le altezze riportate variano secondo la fonte.',
  faonte: 'Il racconto è di Svetonio. Che la villa fosse proprio questa è un’ipotesi.',
  gordiani: 'I resti sono certi. L’attribuzione ai Gordiani è soltanto tradizionale.',
  isola: 'Il santuario è certo. Sull’anno le fonti non concordano: 291 o 289 a.C.',
  cecilia: 'L’iscrizione dà il nome della donna e del padre. Chi fosse esattamente il marito è una deduzione.',
  acquedotto: 'I resti e i nomi sono certi. Le arcate disegnate in città sono semplificate.',
  fidenae: 'Le date della conquista vengono dalla tradizione e variano.',
  _insulae: 'Le vie principali seguono all’incirca tracciati noti. Isolati, case e giardini sono inventati.'
};
