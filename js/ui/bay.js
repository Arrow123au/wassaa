// Original shore panoramas for 潮の記憶. The rightmost 310 units also work alone on a narrow phone.
// Scenery is drawn only when the journal changes. No external pictures, canvas readbacks or timers.
const palette = {
  port:     ['#142639', '#50758a', '#e5b485', '#1d3a48', '#10232d', '#f4d9a6'],
  refinery: ['#281f33', '#854844', '#ffc073', '#553331', '#241f27', '#ffb94e'],
  shipyard: ['#161d3e', '#645c89', '#ec9c94', '#342e49', '#151c32', '#f2c4c7'],
  cape:     ['#082639', '#267278', '#ffc594', '#245456', '#0c282f', '#ffeab4'],
};

const lights = (x, y, n, step, dy = 0, w = 3) => Array.from({ length: n }, (_, i) =>
  '<rect x="' + (x + i * step) + '" y="' + (y + i * dy) + '" width="' + w + '" height="2" rx=".5"/>').join('');

function crane(x, y, scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="currentColor" stroke-linejoin="round">
    <path d="M-16 0L-6-21V-65H9V-22L19 0M-13-5H16M-6-24H9" stroke-width="4"/>
    <path d="M-6-64L9-52-6-41 9-30M-6-30L9-41-6-52 9-64M-10-67L0-91 12-64M-30-61L0-91 69-110M0-91L42-91" stroke-width="1.5"/>
    <path d="M-35-54L4-64 71-110 7-56Z" stroke-width="2"/>
    <path d="M4-64L14-62 13-70 23-69 23-76 31-77 32-83 41-85 40-89 48-91 49-95 56-98M69-109V-46M65-106V-46"/>
    <path fill="currentColor" d="M-12-67H12V-56H-12ZM-36-61H-17V-51H-36ZM64-46H70L68-40H66Z"/>
    <path stroke="#f6cb88" stroke-width="2" d="M4-63H10M-34-59h3"/>
  </g>`;
}

function stack(x, bottom, h, w) {
  return `<g transform="translate(${x} ${bottom})">
    <path d="M0 0V-${h}h${w}V0ZM-6-14h${w + 12}v3H-6Z"/>
    <path d="M-4 0V-${h - 4}H${w + 4}V0" stroke="currentColor" fill="none"/>
    <g fill="currentColor">${Array.from({ length: h / 16 | 0 }, (_, i) => '<rect x="-5" y="-' + (6 + i * 16) + '" width="' + (w + 10) + '" height="2"/>').join('')}</g>
    <g fill="#ff994c">${lights(2, -h + 4, h / 16 | 0, 0, 16, w - 3)}</g>
  </g>`;
}

function harbour(map, found) {
  // The ropeway, the ward and the cliff. The lantern room stays dark. Only the channel light below it shines.
  if (map === 'cape') return `
    <path d="M160 147L196 112 240 103 273 97 310 115 342 117 369 109 391 112 419 103 444 105 463 85 485 81 510 58 536 61 557 74 567 90 580 111 610 135 636 141 674 139V147Z"/>
    <path d="M414 115L448 108 452 99 469 90M512 80L495 97 466 104M538 79L560 98 567 114M471 119L519 103 537 109" fill="none" stroke="#2d5756" stroke-width="2"/>
    <path d="M411 109V76H413V108M404 82H420V84H404ZM461 91V64H463V90M455 69H469V71H455Z"/>
    <path d="M362 96Q394 94 412 82Q438 89 462 70Q487 77 514 60" fill="none" stroke="currentColor"/>
    <path d="M510 78V55H532V75M494 57L520 46 545 57ZM570 105V57H575V107ZM560 61V56H586V61Z"/>
    <path d="M531 60Q654 109 780 92M531 55Q654 104 780 87M578 63L574 82 562 101M572 61L592 121M650 91V102" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <path d="M638 116V101H662V116ZM636 102L650 96 664 102Z"/>
    <path d="M634 117H738V121H634ZM635 138V119H638V138ZM668 147V120H671V147ZM700 147V120H703V147Z"/>
    <path d="M735 148L746 128 757 123 764 106 781 98 804 100 811 93 831 90 849 97 864 86 880 89 900 76V148H844Q835 135 823 148Z"/>
    <path d="M764 108V87H787V105ZM758 89L776 77 793 89ZM847 101V74H899V94ZM841 76L871 63 903 76ZM855 69V59H860V69Z"/>
    <path d="M804 106L811 55H831L838 105ZM802 56V52H840V56ZM806 42L821 32 836 42ZM809 51V41H833V52Z"/>
    <path d="M811 62H831L832 69H809ZM807 84H834L835 90H806Z" fill="#b66550"/>
    <path d="M812 43H830V50H812Z" fill="#365863"/>
    <path d="M821 33V24M805 53V48H837V53M816 41V52M825 41V52M802 83H835M805 82V77H834V82M829 84V96" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="M811 72L620 145 663 144 812 76Z" fill="url(#dv-beam)"/>
    <circle cx="811" cy="74" r="22" fill="url(#dv-light)"/>
    <g fill="#fff3b6"><path d="M806 72H814V76H806Z"/>${lights(643, 105, 3, 6)}${lights(767, 92, 3, 6)}${lights(854, 81, 6, 7)}${lights(510, 61, 4, 5)}</g>
    <path d="M715 136H753M719 140H743M774 117L794 109M787 123L821 113M861 117L884 104" fill="none" stroke="#467071" stroke-width="1.6"/>
    ${found >= 16 ? '<path d="M823 93L827 91 831 94 834 91 841 94 840 98 835 97 836 105H826L827 96 823 97Z" fill="#fff7d8"/><path d="M827 97L836 100" stroke="#3584a0"/>' : ''}`;
  if (map === 'refinery') return `
    ${stack(508, 147, 72, 7)}${stack(529, 147, 60, 11)}${stack(660, 147, 92, 11)}
    ${stack(687, 147, 69, 8)}${stack(812, 147, 99, 14)}${stack(847, 147, 76, 9)}
    <path d="M452 148V127H566V102Q591 89 616 102V131H716V110Q758 88 794 110V148ZM833 148V121H900V148Z"/>
    <path d="M491 124h76v-18h70v32h42v-41h22v30h120v-16h79M570 102h42M725 110h59M646 141V88h16" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M808 48L764 18Q781 25 792 21Q776 15 771 2Q800 17 806 14Q829 29 823 48Z" fill="url(#dv-fire)" opacity=".6"/>
    <path d="M814 48Q807 40 804 33Q802 26 788 24Q809 23 812 32L814 23Q827 37 819 48Z" fill="#ff7e32"/>
    <path d="M815 48Q808 35 812 39L817 41 816 31Q823 41 819 48Z" fill="#ffed93"/>
    <g fill="#ffcc7e">${lights(572, 111, 4, 9)}${lights(727, 121, 6, 11)}${lights(620, 139, 27, 8)}</g>`;
  if (map === 'shipyard') return `
    ${crane(530, 148, .73)}${crane(638, 145, 1)}${crane(872, 145, .67)}
    <path d="M688 143V99L698 58H828L844 143H832L819 66H708L699 143ZM687 58V46H839V58Z"/>
    <path d="M698 46V42H833V46M724 61V104M729 61V104M786 61V90M791 61V90M678 146H864" stroke="currentColor" fill="none"/>
    <path d="M686 102L806 96 842 82 823 134H708ZM710 104V82H743V91H753V103M722 84V68H724V84ZM760 100V86H768V100Z"/>
    <path d="M740 104L807 100 834 90M708 123H826" fill="none" stroke="#9f6061" stroke-width="2"/>
    <g fill="#ffcf91">${lights(710, 50, 9, 14)}${lights(712, 85, 5, 6)}${lights(770, 109, 7, 8)}</g>
    <path d="M688 105L718 149M719 106L745 149M754 108L781 149M785 108L819 149M816 108L845 149" stroke="currentColor" stroke-width="4"/>`;
  return `
    ${crane(548, 147, .73)}${crane(639, 147, 1.04)}
    <path d="M412 144V123L446 111 479 123V127L512 115 544 126V148H412ZM602 144V122H680V139H708V148H602ZM758 147L786 121 839 111 892 136H900V151Z"/>
    <path d="M801 121L807 63H821L827 120ZM803 63V60H825V63ZM805 49L814 41 823 49Z"/>
    <path d="M807 82H822L823 93H806Z" fill="#894039"/>
    <path d="M808 50H820V60H808Z" fill="#ffcb76"/>
    <path d="M808 50L519 8 559 72 808 60Z" fill="url(#dv-beam)"/>
    <path d="M805 49H823V60H805ZM801 59H827V66H801ZM814 41V34" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="814" cy="55" r="21" fill="url(#dv-light)"/>
    <path d="M847 118V88L871 73 896 88V139Z"/>
    <g fill="#f5c081">${lights(854, 91, 4, 8)}${lights(442, 131, 9, 8)}${lights(605, 128, 8, 9)}${lights(829, 107, 3, 6)}</g>`;
}

/** Distant boats return as more of this district's cargo enters the journal. */
export function bay(map, found) {
  const [top, middle, horizon, distant, front, sun] = palette[map];
  let chop = '', town = '', boats = '', sky = '';
  for (let i = 0; i < 66; i++) {
    const y = 147 + i * i * 17 % 57, x = 368 + (i * 219 + i * i) % 513;
    chop += '<path d="M' + x + ' ' + y + 'h' + (3 + (i * 7) % 24) + '"/>';
  }
  for (let i = 0; i < 38; i++) {
    const h = 4 + (i * i * 17) % 25;
    town += '<rect x="' + (369 + 15 * i) + '" y="' + (140 - h) + '" width="13" height="' + h + '"/>';
  }
  for (let i = 0; i < 18; i++) sky += '<circle cx="' + (382 + i * 97 % 512) + '" cy="' + (11 + i * 31 % 59) + '" r="' + (i % 5 ? .68 : 1.12) + '"/>';
  for (let i = 0; i < 3; i++) {
    if (i > 0 && found < (i === 1 ? 4 : 12)) continue;
    const [x, y, size] = [[729, 171, 1], [612, 157, .52], [882, 164, .8]][i];
    boats += `<g transform="translate(${x} ${y}) scale(${size})">
      <path d="M-63-13L-20-9H12L21-13 58-18 50-3 43 0H-55ZM-42-8V-24H-11V-14H3V-8ZM-38-24L-33-31H-16L-14-23Z"/>
      <path d="M-26-30V-46M-34-41H-16M-50-12H-60V-21M2-8V-15L36-17V-11" stroke="${front}" fill="none" stroke-width="2"/>
      <path d="M-52-4H46L49-7H-55Z" fill="#8c4e43"/>
      <g fill="#f9db96">${lights(-39, -21, 4, 7, 0, 5)}${lights(-45, -10, 6, 9, 0, 3)}</g>
      <circle cx="-26" cy="-46" r="7" fill="url(#dv-light)"/>
      <circle cx="-26" cy="-46" r="1.4" fill="#fff4d0"/>
      <path d="M-56 2H46M-46 6H-12M-18 9H17M-29 14H36" fill="none" stroke="${front}" stroke-width="2"/>
    </g>`;
  }
  return `<svg class="dv-bay" aria-hidden="true" focusable="false" viewBox="0 0 900 204" preserveAspectRatio="xMaxYMid slice">
    <defs>
      <linearGradient id="dv-sky" x2="0" y2="1">
        <stop stop-color="${top}"/><stop offset=".38" stop-color="${middle}"/><stop offset=".71" stop-color="${horizon}"/>
        <stop offset=".72" stop-color="${distant}"/><stop offset=".75" stop-color="${middle}"/><stop offset="1" stop-color="${front}"/>
      </linearGradient>
      <radialGradient id="dv-light"><stop stop-color="#fff9c9"/><stop offset=".36" stop-color="${sun}" stop-opacity=".5"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient>
      <linearGradient id="dv-beam"><stop stop-color="${sun}" stop-opacity="0"/><stop offset="1" stop-color="${sun}" stop-opacity=".65"/></linearGradient>
      <linearGradient id="dv-fire" x2="0" y2="1"><stop stop-color="#e15b30" stop-opacity="0"/><stop offset="1" stop-color="#fa6434"/></linearGradient>
    </defs>
    <path fill="url(#dv-sky)" d="M0 0H900V204H0Z"/>
    <g fill="#faeddb" opacity=".76">${sky}</g>
    <circle cx="744" cy="70" r="80" fill="url(#dv-light)"/><circle cx="744" cy="70" r="24" fill="${sun}"/>
    <path fill="${horizon}" opacity=".32" d="M570 59L669 53 752 57 864 50 900 54 749 62ZM400 86L629 73 702 83 829 80 881 86 692 88Z"/>
    <path fill="${distant}" opacity=".49" d="M252 85L350 73 444 110 501 98 524 106 575 87 619 103 663 99 701 117 790 92 828 93 895 66 900 69V143H252Z"/>
    <g fill="${distant}">${town}<rect x="357" y="137" width="543" height="10"/></g>
    <g fill="${sun}">${lights(389, 135, 41, 12, 0, 2)}</g>
    <g stroke="${sun}" stroke-linecap="round" opacity=".5">${chop}</g>
    <g fill="${front}" color="${front}">${harbour(map, found)}${boats}</g>
    <path d="M517 98Q522 91 529 97Q534 89 542 94M558 76Q566 71 570 76Q577 66 583 71M773 35Q780 32 782 37Q786 29 793 30" fill="none" stroke="${front}" stroke-width="1.5"/>
    <g fill="${front}"><path d="M900 172L875 179 866 201H774V204H900ZM861 201V163H869V201ZM821 201V179H827V201Z"/>
    <path d="M824 183Q845 196 865 168Q885 191 906 148" fill="none" stroke="${front}" stroke-width="2"/></g>
  </svg>`;
}
