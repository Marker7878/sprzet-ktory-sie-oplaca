export default function Logo({small=false}:{small?:boolean}) {
 return <div className={`mw-logo ${small?'mw-logo-small':''}`} aria-label="MEZ WORKS">
  <i className="mw-screw mw-screw-tl"/><i className="mw-screw mw-screw-tr"/><i className="mw-screw mw-screw-bl"/><i className="mw-screw mw-screw-br"/>
  <div className="mw-logo-mez">MEZ</div><div className="mw-logo-works">WORKS</div>
  <span className="mw-logo-tag">RANKINGI SPRZĘTU · TESTY · OPINIE</span>
 </div>;
}
