import Link from 'next/link';

export default function About() {
  return (
    <main className="wrap about">
      <div className="eyebrow">DEFENSA DEL PROYECTO · WEEK 16</div>
      <h1>Agua en seguimiento</h1>
      <div className="about-grid">
        <article className="panel">
          <h2>La necesidad</h2>
          <p>Un aviso de WhatsApp que queda fuera de la lista puede retrasar la visita o llevar a cerrar con información anterior.</p>
        </article>
        <article className="panel">
          <h2>El producto</h2>
          <p>Organiza avisos capturados por el equipo, responsables, aceptación y próximos pasos. Para cerrar, exige registrar la reparación, una prueba satisfactoria con suministro adecuado y la confirmación del hogar.</p>
          <p>En el caso ficticio H-002, guardar una acción sin suministro adecuado mantiene el caso pendiente y el cierre bloqueado.</p>
        </article>
        <article className="panel">
          <h2>Quién lo usa</h2>
          <p>La coordinadora concilia WhatsApp y Excel, el equipo técnico prueba la reparación y la familia confirma qué pasó. El comité decide si financia el piloto.</p>
        </article>
        <article className="panel">
          <h2>Precio</h2>
          <p>Site se propone a $490 MXN al mes por un sitio y hasta 25 casos activos. La renovación depende de demostrar que el beneficio mensual cubre el costo y que se mantienen los cierres verificados.</p>
          <Link className="text-link" href="/pricing">Ver el ejemplo de precio</Link>
        </article>
        <article className="panel">
          <h2>Siguiente paso</h2>
          <p>En un turno real, medir en qué momento vence el plazo: antes de que el aviso aparezca en pendientes, antes de que alguien acepte el traspaso o después por falta de capacidad. Comparar con Excel mejorado.</p>
          <Link className="text-link" href="/product">Probar con casos ficticios</Link>
        </article>
      </div>
    </main>
  );
}
