import { Live } from "../live";

const fixes = ["Say what the page is about", "Describe the pictures", "Make pale text darker"];

/** The page of a website, drawn on a blue wall. Right of the string the wall is plaster, and the string swings. */
export function PlumblineArt() {
  return (
    <Live act="plumbline" className="wall-room">
      <svg className="sprite" width="0" height="0" aria-hidden="true">
        <symbol id="page-drawing" viewBox="0 0 520 640">
          <g fill="none" stroke="currentColor" strokeWidth="3.5">
            <path d="M3 3H517V637H3ZM3 56H517M40 206H480V404H40ZM40 206 480 404M480 206 40 404" />
            <circle cx="28" cy="30" r="8" />
            <circle cx="54" cy="30" r="8" />
            <path d="M110 18H480V42H110Z" />
            <path d="M40 440H480M40 466H440M40 492H466M40 518H300" />
          </g>
          <path fill="currentColor" d="M40 90H410V122H40ZM40 136H290V168H40ZM40 558H196V604H40Z" />
        </symbol>
      </svg>
      <Drawing />
      <div className="plaster" data-turn="1">
        <div className="plaster-in" data-turn="-1">
          <Drawing />
        </div>
      </div>
      <div className="string" data-turn="1" data-string aria-hidden="true">
        <Bob />
      </div>
      <p className="lean">
        <b data-lean>3.8°</b> <span data-verdict>off the line</span>
      </p>
      <ul className="fixes">
        {fixes.map((fix) => (
          <li key={fix}>
            <button type="button" data-fix aria-pressed="false">
              {fix}
            </button>
          </li>
        ))}
      </ul>
    </Live>
  );
}

const Drawing = () => (
  <svg className="page-drawing" data-page viewBox="0 0 520 640" aria-hidden="true">
    <use href="#page-drawing" />
  </svg>
);

/** The brass weight of Plumbline: a cap, a body turned on a lathe, and a steel point. */
const Bob = () => (
  <svg className="bob" viewBox="0 0 60 150">
    <path fill="#e8ae2e" d="M30 0c4.6 0 7 2.6 7 6v5h3v14h4v4h-1c7.5 5 11 13 11 23 0 25-14 53-21 76h-6C20 105 6 77 6 52c0-10 3.5-18 11-23h-1v-4h4V11h3V6c0-3.4 2.4-6 7-6Z" />
    <path fill="#a87612" d="M43 29c7.5 5 11 13 11 23 0 25-14 53-21 76h-3c6-24 15.5-50 15.5-76 0-9-2-17-6.5-23Z" />
    <path fill="#f6d27a" d="M17.5 34C13 39 11.5 45 11.5 52c0 22 9 45 14.5 66-3-21-8-43-8-66 0-7 .8-12.5 3-18ZM16 25h28v4H16z" />
    <path stroke="#a87612" strokeWidth="1.5" fill="none" d="M23 12v12M26.5 12v12M30 12v12M33.5 12v12M37 12v12M6.3 57.5h47.4M7 62h46" />
    <path fill="#0a1440" d="M27 128h6l-3 21Z" />
  </svg>
);
