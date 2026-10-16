// 6 láminas = 6 clics. Cada una trae quién habla, el guion v4 completo (para la vista de presentador)
// y cómo queda el escenario 3D.
//
// mundo.cam      vista de la escalera
// mundo.faltan   peldaños que faltan abajo (0 = escalera completa)
// mundo.junior   peldaño donde está el junior (-1 = no está)
// mundo.luz      intensidad del haz de escenario (0..1.5)
// mundo.cima     0..1 brillo del aro de la cima
// mundo.construir  true = la luz sube y reconstruye los peldaños

export const LAMINAS = [
  {
    titulo: 'Hook', tiempo: '50 s', habla: 'Vicente + Arnaldo',
    nota: [
      'VICENTE (sin saludar): «Levanten la mano los que usaron IA esta semana para una tarea.» (2–3 s)',
      'VICENTE: «Ahora mantengan la mano arriba solo los que revisaron lo que les entregó, línea por línea.» (2 s de silencio)',
      'Plan B: «Ok, son honestos: casi nadie revisa».',
      'ARNALDO: «Esa diferencia es justo lo que hoy le falta a un junior. La IA hace el trabajo en segundos, pero nadie le enseña si el resultado está bien o está mal.»',
      'VICENTE: «Stanford midió que desde 2022 el empleo de programadores de 22 a 25 años, nuestra edad, cayó casi un 20 %. TCS calcula que la IA puede hacer hasta el 87 % de las tareas de entrada.»',
      'ARNALDO: «Y si nadie entra como junior… en unos años no va a haber seniors.»',
    ],
    mundo: { cam: 'hook', faltan: 4, junior: -1, luz: 1, cima: .35 },
  },
  {
    titulo: 'Problema', tiempo: '45 s', habla: 'Arnaldo',
    nota: [
      '«Existe la idea de que la IA viene a reemplazar al junior. Pero la IA se equivoca: inventa datos, “alucina”. Prescindir del junior no ahorra costos: crea un riesgo ante el cliente.»',
      '«El junior hoy trabaja con la IA a ciegas. En INACAP y DUOC vimos que la usan a diario, pero aprenden a la mala. Al primo de Vicente le pasó en su primer trabajo: entregó un análisis con números malos y nadie le explicó qué falló.»',
      '«Antes lo resolvía un senior al lado. Pero tener un senior enseñándole a cada junior todo el día es imposible, y el 83 % de las empresas TI en Chile ya no encuentra esos perfiles.»',
    ],
    mundo: { cam: 'vacio', faltan: 4, junior: -1, luz: .55, cima: .2 },
  },
  {
    titulo: 'Actor + journey', tiempo: '40 s', habla: 'Mateo',
    nota: [
      '«Nuestro actor es el junior recién egresado, de 21 a 23 años, en su primer trabajo en consultoría o tecnología.»',
      '(Señalar el paso 3.) «Su momento crítico es cuando ejecuta su primer encargo real. Tiene que trabajar y aprender al mismo tiempo: no conoce cómo se hacen las cosas, usa IA para avanzar y no sabe si está bien. No pregunta, porque su jefe está ocupado.»',
      '«Lo que necesita es una guía paso a paso, en tiempo real, que conozca la empresa y que le muestre dónde revisar antes de entregar. Que no le regale la respuesta, sino que lo rete a pensar y a verificar.»',
    ],
    mundo: { cam: 'vacio', faltan: 4, junior: 4, luz: .7, cima: .2 },
  },
  {
    titulo: 'Propuesta', tiempo: '75 s', habla: 'Maximiliano (+ Martín en la escena)',
    nota: [
      'MAX: «Les presentamos Ascenso: un asistente virtual que vive en el computador del junior y trabaja mano a mano con él. No es un reemplazo ni un atajo: es un copiloto de entrenamiento. Se los mostramos.»',
      'ESCENA (sigue la ventana, cada mensaje aparece solo): MARTÍN «¿Cómo armo el reporte de este cliente?» · MAX/Ascenso «Usa su plantilla…» · MARTÍN «Listo. ¿Lo envío?» · MAX/Ascenso «Marzo crece 340 %. ¿Estás seguro? Revisemos la fuente.» · MARTÍN «…Sumé febrero dos veces.»',
      'MAX: «Ahí están las tres cosas que hace Ascenso. Guía: cómo se hace la tarea en esta empresa, con información en tiempo real (Medula, una tecnología que ya existe). Reta: detecta inconsistencias y pregunta. Entrena: sube la dificultad y acorta el tiempo que el junior es junior.»',
      'MAX: «¿Y el senior? Ya no tiene que estar al lado todo el día: supervisa los hitos y recibe trabajo ya revisado. En una frase: la IA acelera, el junior valida y decide.»',
    ],
    mundo: { cam: 'construye', faltan: 0, junior: 7, luz: 1.25, cima: .6, construir: true },
  },
  {
    titulo: 'Validación', tiempo: '45 s', habla: 'Martín (+ Vicente)',
    nota: [
      '«El riesgo obvio es que el junior termine dependiendo del asistente. Ese es nuestro supuesto crítico: que trabajar con Ascenso le da criterio propio, no dependencia.»',
      '«Lo probamos con dos grupos de juniors: uno trabaja como siempre y el otro entrena con Ascenso. Al final, los dos reciben el mismo encargo con tres errores escondidos…» VICENTE: «…y les quitamos Ascenso a los dos grupos.»',
      '«Medimos cuántos errores detecta cada junior por su cuenta y qué tan bien defiende su trabajo frente a su jefe. El éxito es que el grupo que entrenó con Ascenso detecte más de la mitad solo. Si le va bien con el asistente pero cae sin él, generó dependencia, y se rediseña antes de escalar.»',
    ],
    mundo: { cam: 'vacio', faltan: 0, junior: 7, luz: .6, cima: .4 },
  },
  {
    titulo: 'Impacto + siguiente paso', tiempo: '45 s', habla: 'Mateo + Martín (cierra Vicente)',
    nota: [
      'MATEO: «Para TCS: entregables de mejor calidad, menos miedo a los errores de la IA y juniors que llegan antes a senior. Para el junior: deja de ser reemplazable y se convierte en el filtro de calidad que la empresa necesita.»',
      'MARTÍN: «El siguiente paso es un piloto cerrado de dos semanas con un grupo pequeño de juniors de TCS, para medir estos resultados en vivo.»',
      'MATEO: «Al principio les preguntamos quién revisa lo que le entrega la IA… y casi nadie dejó la mano arriba.»',
      'VICENTE: «Con Ascenso, la próxima generación sí la va a dejar arriba. Gracias.»',
    ],
    mundo: { cam: 'cima', faltan: 0, junior: 11, luz: 1.5, cima: 1 },
  },
];
