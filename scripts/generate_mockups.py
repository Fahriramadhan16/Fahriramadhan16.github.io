"""Generate crisp 1200x675 illustrative SVG mockups for Fahri Studio v0.3.0.
All charts, rows, metrics, and diagrams represent synthetic/conceptual data only.
"""
from pathlib import Path
import html

OUT = Path("public/assets/mockups")
GAL_OUT = Path("public/assets/gallery")
OUT.mkdir(parents=True, exist_ok=True)
GAL_OUT.mkdir(parents=True, exist_ok=True)

FONT = "Inter, 'Geist Variable', system-ui, -apple-system, sans-serif"
MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"


def esc(s: str) -> str:
    return html.escape(str(s), quote=True)


def frame(title: str, subtitle: str, accent: str, body: str, badge: str = "SYNTHETIC MOCKUP", light: bool = False) -> str:
    bg = "#f8fafc" if light else "#0d1117"
    surface = "#ffffff" if light else "#151b23"
    border = "#e2e8f0" if light else "#263041"
    ink = "#0f172a" if light else "#f1f5f9"
    muted = "#64748b" if light else "#94a3b8"
    chip_bg = "#f1f5f9" if light else "#1e2633"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="{esc(title)}">
  <defs>
    <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{accent}"/>
      <stop offset="100%" stop-color="{accent}" stop-opacity="0.65"/>
    </linearGradient>
    <pattern id="dotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="{border}" opacity="0.55"/>
    </pattern>
  </defs>
  <rect width="1200" height="675" fill="{bg}"/>
  <rect width="1200" height="675" fill="url(#dotGrid)"/>
  <!-- App Window Top Bar -->
  <rect x="28" y="24" width="1144" height="627" rx="18" fill="{surface}" stroke="{border}" stroke-width="1.5"/>
  <rect x="28" y="24" width="1144" height="54" rx="18" fill="{chip_bg}"/>
  <rect x="28" y="60" width="1144" height="18" fill="{chip_bg}"/>
  <line x1="28" y1="78" x2="1172" y2="78" stroke="{border}" stroke-width="1"/>
  <circle cx="58" cy="51" r="6" fill="#f87171"/>
  <circle cx="80" cy="51" r="6" fill="#fbbf24"/>
  <circle cx="102" cy="51" r="6" fill="#34d399"/>
  <text x="128" y="56" font-family="{FONT}" font-size="16" font-weight="600" fill="{ink}">{esc(title)}</text>
  <text x="128" y="114" font-family="{FONT}" font-size="14" fill="{muted}">{esc(subtitle)}</text>
  <rect x="944" y="38" width="206" height="26" rx="13" fill="{accent}" fill-opacity="0.14" stroke="{accent}" stroke-opacity="0.45"/>
  <text x="1047" y="56" text-anchor="middle" font-family="{MONO}" font-size="11" font-weight="600" fill="{accent}">{esc(badge)}</text>
  <g transform="translate(0, 0)">
    {body}
  </g>
  <text x="58" y="634" font-family="{MONO}" font-size="11" fill="{muted}" opacity="0.85">Fahri Studio · Illustrative Preview · Not Real Production Records</text>
  <text x="1142" y="634" text-anchor="end" font-family="{MONO}" font-size="11" fill="{muted}" opacity="0.85">1200 × 675</text>
</svg>'''


def write_svg(name: str, content: str, gallery: bool = False):
    target = (GAL_OUT if gallery else OUT) / name
    target.write_text(content, encoding="utf-8")


# =====================================================================
# A. EMPLOYEE MANAGEMENT SYSTEM (5 mockups — Python, Streamlit, SQLite)
# =====================================================================
write_svg("emp-overview.svg", frame(
    "Employee Management · Overview Dashboard",
    "Streamlit + SQLite HR workspace · Active synthetic test dataset (89 employees, 8 departments)",
    "#38bdf8",
    '''
    <!-- Sidebar -->
    <rect x="48" y="132" width="196" height="474" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="72" y="166" font-family="''' + FONT + '''" font-size="12" font-weight="600" fill="#94a3b8">NAVIGATION</text>
    <rect x="64" y="182" width="164" height="36" rx="8" fill="#38bdf8" fill-opacity="0.16"/>
    <text x="80" y="205" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#38bdf8">Overview</text>
    <text x="80" y="246" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Employee Directory</text>
    <text x="80" y="286" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Register / Edit</text>
    <text x="80" y="326" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Contract Monitor</text>
    <text x="80" y="366" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Analytics &amp; Export</text>
    <rect x="64" y="514" width="164" height="72" rx="10" fill="#1e2633"/>
    <text x="78" y="540" font-family="''' + MONO + '''" font-size="11" fill="#94a3b8">ROLE MODE</text>
    <text x="78" y="562" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#e2e8f0">Admin (Write + Audit)</text>
    <!-- KPI cards -->
    <g transform="translate(268, 132)">
      <rect width="208" height="106" rx="12" fill="#101620" stroke="#263041"/>
      <text x="18" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Active Employees (Test)</text>
      <text x="18" y="72" font-family="''' + FONT + '''" font-size="36" font-weight="700" fill="#f8fafc">89</text>
      <text x="18" y="92" font-family="''' + MONO + '''" font-size="11" fill="#34d399">8 departments · SQLite</text>

      <rect x="224" width="208" height="106" rx="12" fill="#101620" stroke="#263041"/>
      <text x="242" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Contracts Expiring &lt;30d</text>
      <text x="242" y="72" font-family="''' + FONT + '''" font-size="36" font-weight="700" fill="#fbbf24">6</text>
      <text x="242" y="92" font-family="''' + MONO + '''" font-size="11" fill="#fbbf24">Review required</text>

      <rect x="448" width="208" height="106" rx="12" fill="#101620" stroke="#263041"/>
      <text x="466" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Tenure Rule Example</text>
      <text x="466" y="68" font-family="''' + FONT + '''" font-size="28" font-weight="700" fill="#38bdf8">4y 6m</text>
      <text x="466" y="92" font-family="''' + MONO + '''" font-size="11" fill="#94a3b8">2018-01-01 → 2022-07-01</text>

      <rect x="672" width="204" height="106" rx="12" fill="#101620" stroke="#263041"/>
      <text x="690" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Audit Events Logged</text>
      <text x="690" y="72" font-family="''' + FONT + '''" font-size="36" font-weight="700" fill="#f8fafc">142</text>
      <text x="690" y="92" font-family="''' + MONO + '''" font-size="11" fill="#94a3b8">Synthetic trace</text>
    </g>
    <!-- Bar Chart -->
    <rect x="268" y="258" width="560" height="348" rx="12" fill="#101620" stroke="#263041"/>
    <text x="292" y="292" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Headcount by Department (Synthetic)</text>
    <g transform="translate(296, 330)">
      <line x1="0" y1="210" x2="504" y2="210" stroke="#263041"/>
      <rect x="12" y="54" width="42" height="156" rx="6" fill="#38bdf8"/>
      <rect x="74" y="88" width="42" height="122" rx="6" fill="#38bdf8" opacity="0.85"/>
      <rect x="136" y="108" width="42" height="102" rx="6" fill="#38bdf8" opacity="0.78"/>
      <rect x="198" y="70" width="42" height="140" rx="6" fill="#34d399"/>
      <rect x="260" y="122" width="42" height="88" rx="6" fill="#38bdf8" opacity="0.7"/>
      <rect x="322" y="138" width="42" height="72" rx="6" fill="#38bdf8" opacity="0.65"/>
      <rect x="384" y="150" width="42" height="60" rx="6" fill="#38bdf8" opacity="0.6"/>
      <rect x="446" y="114" width="42" height="96" rx="6" fill="#fbbf24" opacity="0.9"/>
      <g font-family="''' + MONO + '''" font-size="10" fill="#94a3b8" text-anchor="middle">
        <text x="33" y="232">OPS</text><text x="95" y="232">IT</text><text x="157" y="232">FIN</text><text x="219" y="232">ENG</text>
        <text x="281" y="232">HR</text><text x="343" y="232">LOG</text><text x="405" y="232">QA</text><text x="467" y="232">SUP</text>
      </g>
    </g>
    <!-- Right Panel -->
    <rect x="844" y="258" width="300" height="348" rx="12" fill="#101620" stroke="#263041"/>
    <text x="866" y="292" font-family="''' + FONT + '''" font-size="15" font-weight="600" fill="#f1f5f9">Data Integrity Checks</text>
    <rect x="866" y="314" width="256" height="58" rx="8" fill="#064e3b" fill-opacity="0.35" stroke="#34d399" stroke-opacity="0.4"/>
    <text x="880" y="339" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#6ee7b7">Exit-date rule enforced</text>
    <text x="880" y="359" font-family="''' + FONT + '''" font-size="11" fill="#a7f3d0">Inactive records freeze tenure</text>
    <rect x="866" y="388" width="256" height="58" rx="8" fill="#1e293b"/>
    <text x="880" y="413" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#e2e8f0">Excel / CSV Import Ready</text>
    <text x="880" y="433" font-family="''' + FONT + '''" font-size="11" fill="#94a3b8">Schema validated before insert</text>
    <rect x="866" y="462" width="256" height="58" rx="8" fill="#1e293b"/>
    <text x="880" y="487" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#e2e8f0">Role-based Permissions</text>
    <text x="880" y="507" font-family="''' + FONT + '''" font-size="11" fill="#94a3b8">Admin vs Reader reporting view</text>
    '''
))

write_svg("emp-directory.svg", frame(
    "Employee Management · Data Directory",
    "Searchable synthetic employee records with department filter, tenure calculation, and status badges",
    "#38bdf8",
    '''
    <rect x="56" y="136" width="420" height="44" rx="10" fill="#0d131c" stroke="#334155"/>
    <text x="76" y="163" font-family="''' + FONT + '''" font-size="14" fill="#64748b">Search employee ID, name, or department...</text>
    <rect x="492" y="136" width="160" height="44" rx="10" fill="#1e2633" stroke="#334155"/>
    <text x="514" y="163" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">Dept: All (8)</text>
    <rect x="666" y="136" width="150" height="44" rx="10" fill="#1e2633" stroke="#334155"/>
    <text x="688" y="163" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">Status: All</text>
    <rect x="974" y="136" width="170" height="44" rx="10" fill="#38bdf8"/>
    <text x="1059" y="163" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0b1220">+ Add Record</text>
    <!-- Table -->
    <rect x="56" y="198" width="1088" height="404" rx="12" fill="#0f151e" stroke="#263041"/>
    <rect x="56" y="198" width="1088" height="44" rx="12" fill="#1b2432"/>
    <g font-family="''' + MONO + '''" font-size="12" font-weight="600" fill="#94a3b8">
      <text x="78" y="225">EMP ID</text><text x="182" y="225">FULL NAME (SYNTHETIC)</text><text x="456" y="225">DEPARTMENT</text>
      <text x="628" y="225">HIRE DATE</text><text x="774" y="225">EXIT DATE</text><text x="910" y="225">TENURE</text><text x="1028" y="225">STATUS</text>
    </g>
    <g font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">
      <line x1="56" y1="296" x2="1144" y2="296" stroke="#1e293b"/>
      <text x="78" y="275" font-family="''' + MONO + '''" font-size="13" fill="#38bdf8">EMP-001</text><text x="182" y="275">Sample Worker A</text><text x="456" y="275">Operations</text><text x="628" y="275">2021-03-01</text><text x="774" y="275" fill="#64748b">—</text><text x="910" y="275">5y 9m</text>
      <rect x="1024" y="258" width="84" height="24" rx="12" fill="#065f46" fill-opacity="0.5"/><text x="1066" y="275" text-anchor="middle" font-size="12" fill="#6ee7b7">Active</text>

      <line x1="56" y1="354" x2="1144" y2="354" stroke="#1e293b"/>
      <text x="78" y="333" font-family="''' + MONO + '''" font-size="13" fill="#38bdf8">EMP-002</text><text x="182" y="333">Sample Worker B</text><text x="456" y="333">IT Support</text><text x="628" y="333">2018-01-01</text><text x="774" y="333" fill="#fbbf24">2022-07-01</text><text x="910" y="333" font-weight="600" fill="#38bdf8">4y 6m</text>
      <rect x="1024" y="316" width="84" height="24" rx="12" fill="#7c2d12" fill-opacity="0.55"/><text x="1066" y="333" text-anchor="middle" font-size="12" fill="#fdba74">Inactive</text>

      <line x1="56" y1="412" x2="1144" y2="412" stroke="#1e293b"/>
      <text x="78" y="391" font-family="''' + MONO + '''" font-size="13" fill="#38bdf8">EMP-003</text><text x="182" y="391">Sample Worker C</text><text x="456" y="391">Logistics</text><text x="628" y="391">2023-08-14</text><text x="774" y="391" fill="#64748b">—</text><text x="910" y="391">3y 4m</text>
      <rect x="1024" y="374" width="84" height="24" rx="12" fill="#065f46" fill-opacity="0.5"/><text x="1066" y="391" text-anchor="middle" font-size="12" fill="#6ee7b7">Active</text>

      <line x1="56" y1="470" x2="1144" y2="470" stroke="#1e293b"/>
      <text x="78" y="449" font-family="''' + MONO + '''" font-size="13" fill="#38bdf8">EMP-004</text><text x="182" y="449">Sample Worker D</text><text x="456" y="449">Engineering</text><text x="628" y="449">2024-02-01</text><text x="774" y="449" fill="#64748b">—</text><text x="910" y="449">2y 10m</text>
      <rect x="1024" y="432" width="84" height="24" rx="12" fill="#065f46" fill-opacity="0.5"/><text x="1066" y="449" text-anchor="middle" font-size="12" fill="#6ee7b7">Active</text>

      <text x="78" y="507" font-family="''' + MONO + '''" font-size="13" fill="#38bdf8">EMP-005</text><text x="182" y="507">Sample Worker E</text><text x="456" y="507">Finance</text><text x="628" y="507">2022-06-01</text><text x="774" y="507" fill="#64748b">—</text><text x="910" y="507">4y 6m</text>
      <rect x="1024" y="490" width="84" height="24" rx="12" fill="#065f46" fill-opacity="0.5"/><text x="1066" y="507" text-anchor="middle" font-size="12" fill="#6ee7b7">Active</text>
    </g>
    <rect x="78" y="544" width="1044" height="40" rx="8" fill="#1e293b"/>
    <text x="96" y="569" font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">Showing 5 of 89 synthetic records · Tenure freezes automatically when status = Inactive and exit_date is recorded.</text>
    '''
))

write_svg("emp-register.svg", frame(
    "Employee Management · Registration & Deactivation Validation",
    "Required exit-date enforcement prevents inactive accounts from inflating service tenure",
    "#38bdf8",
    '''
    <rect x="56" y="138" width="660" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="82" y="176" font-family="''' + FONT + '''" font-size="17" font-weight="600" fill="#f1f5f9">Employee Record Form</text>
    <g font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">
      <text x="82" y="210">Employee Name (synthetic)</text>
      <rect x="82" y="220" width="292" height="42" rx="8" fill="#161f2b" stroke="#334155"/>
      <text x="98" y="246" font-size="14" fill="#f1f5f9">Sample Worker B</text>

      <text x="396" y="210">Department</text>
      <rect x="396" y="220" width="292" height="42" rx="8" fill="#161f2b" stroke="#334155"/>
      <text x="412" y="246" font-size="14" fill="#f1f5f9">IT Support</text>

      <text x="82" y="290">Hire Date</text>
      <rect x="82" y="300" width="292" height="42" rx="8" fill="#161f2b" stroke="#334155"/>
      <text x="98" y="326" font-family="''' + MONO + '''" font-size="14" fill="#f1f5f9">2018-01-01</text>

      <text x="396" y="290">Employment Status</text>
      <rect x="396" y="300" width="292" height="42" rx="8" fill="#161f2b" stroke="#f59e0b"/>
      <text x="412" y="326" font-size="14" fill="#fbbf24">Inactive (Deactivating)</text>

      <text x="82" y="370">Exit Date (Required when Inactive) *</text>
      <rect x="82" y="380" width="606" height="44" rx="8" fill="#161f2b" stroke="#34d399" stroke-width="1.5"/>
      <text x="98" y="407" font-family="''' + MONO + '''" font-size="14" fill="#6ee7b7">2022-07-01</text>
    </g>
    <rect x="82" y="444" width="606" height="62" rx="10" fill="#064e3b" fill-opacity="0.35" stroke="#34d399" stroke-opacity="0.45"/>
    <text x="102" y="471" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#6ee7b7">Validation Passed · Calculated Tenure = 4 years 6 months</text>
    <text x="102" y="491" font-family="''' + FONT + '''" font-size="12" fill="#a7f3d0">Service length frozen at exit date (2022-07-01). Audit log entry queued.</text>
    <rect x="498" y="528" width="190" height="46" rx="10" fill="#38bdf8"/>
    <text x="593" y="556" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0b1220">Save &amp; Log Audit</text>
    <!-- Guard Panel -->
    <rect x="740" y="138" width="404" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="766" y="176" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Why Exit Date Is Mandatory</text>
    <rect x="766" y="200" width="352" height="106" rx="10" fill="#7f1d1d" fill-opacity="0.32" stroke="#f87171" stroke-opacity="0.5"/>
    <text x="786" y="228" font-family="''' + MONO + '''" font-size="12" font-weight="600" fill="#fca5a5">REJECTED CASE (EMPTY EXIT DATE)</text>
    <text x="786" y="256" font-family="''' + FONT + '''" font-size="13" fill="#fecaca">Status = Inactive, Exit Date = NULL</text>
    <text x="786" y="280" font-family="''' + FONT + '''" font-size="12" fill="#fca5a5">→ Blocked: would cause tenure to drift</text>
    <rect x="766" y="328" width="352" height="122" rx="10" fill="#1e293b"/>
    <text x="786" y="356" font-family="''' + MONO + '''" font-size="12" font-weight="600" fill="#38bdf8">AUDIT LOG PREVIEW</text>
    <text x="786" y="384" font-family="''' + MONO + '''" font-size="11" fill="#cbd5e1">action: DEACTIVATE_EMPLOYEE</text>
    <text x="786" y="406" font-family="''' + MONO + '''" font-size="11" fill="#cbd5e1">tenure_frozen: "4y 6m"</text>
    <text x="786" y="428" font-family="''' + MONO + '''" font-size="11" fill="#94a3b8">actor: admin_demo</text>
    '''
))

write_svg("emp-contracts.svg", frame(
    "Employee Management · Contract Monitoring",
    "Track fixed-term renewals, probation dates, and contract alerts across departments (synthetic)",
    "#38bdf8",
    '''
    <rect x="56" y="138" width="1088" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="176" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Contract Timeline (Synthetic 90-Day Window)</text>
    <g font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">
      <text x="320" y="212">JAN</text><text x="530" y="212">FEB</text><text x="740" y="212">MAR</text><text x="950" y="212">APR</text>
    </g>
    <line x1="320" y1="226" x2="320" y2="520" stroke="#1e293b"/>
    <line x1="530" y1="226" x2="530" y2="520" stroke="#1e293b"/>
    <line x1="740" y1="226" x2="740" y2="520" stroke="#1e293b"/>
    <line x1="950" y1="226" x2="950" y2="520" stroke="#1e293b"/>
    <g font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">
      <text x="84" y="268">Contract #C-104 · Ops</text>
      <rect x="320" y="248" width="210" height="28" rx="8" fill="#fbbf24" fill-opacity="0.85"/>
      <text x="334" y="267" font-size="12" font-weight="600" fill="#0f172a">Expires in 14d</text>

      <text x="84" y="330">Contract #C-108 · IT</text>
      <rect x="320" y="310" width="520" height="28" rx="8" fill="#38bdf8" fill-opacity="0.85"/>
      <text x="334" y="329" font-size="12" font-weight="600" fill="#0f172a">Renewal scheduled · Q1</text>

      <text x="84" y="392">Contract #C-112 · Eng</text>
      <rect x="320" y="372" width="710" height="28" rx="8" fill="#34d399" fill-opacity="0.8"/>
      <text x="334" y="391" font-size="12" font-weight="600" fill="#0f172a">Active · Permanent review</text>

      <text x="84" y="454">Contract #C-119 · Log</text>
      <rect x="320" y="434" width="160" height="28" rx="8" fill="#f87171" fill-opacity="0.88"/>
      <text x="334" y="453" font-size="12" font-weight="600" fill="#0f172a">Action due</text>
    </g>
    <rect x="84" y="534" width="1032" height="44" rx="10" fill="#1e293b"/>
    <text x="104" y="561" font-family="''' + FONT + '''" font-size="13" fill="#cbd5e1">Synthetic alert threshold: 30 days prior to end date · Export summary ready in CSV / Excel.</text>
    '''
))

write_svg("emp-analytics.svg", frame(
    "Employee Management · Analytics & Reporting",
    "Department ratios, retention trend, and downloadable CSV/Excel report builder (synthetic)",
    "#38bdf8",
    '''
    <rect x="56" y="138" width="668" height="320" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="82" y="174" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Monthly Active Headcount Trend (Synthetic)</text>
    <polyline points="96,388 186,368 276,374 366,336 456,312 546,294 636,272 686,258" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="96,388 186,368 276,374 366,336 456,312 546,294 636,272 686,258 686,418 96,418" fill="#38bdf8" fill-opacity="0.14"/>
    <line x1="82" y1="418" x2="696" y2="418" stroke="#334155"/>
    <rect x="744" y="138" width="400" height="320" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="772" y="174" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Contract Type Mix</text>
    <circle cx="944" cy="306" r="96" fill="none" stroke="#1e293b" stroke-width="32"/>
    <circle cx="944" cy="306" r="96" fill="none" stroke="#38bdf8" stroke-width="32" stroke-dasharray="330 603" stroke-linecap="butt" transform="rotate(-90 944 306)"/>
    <circle cx="944" cy="306" r="96" fill="none" stroke="#34d399" stroke-width="32" stroke-dasharray="170 603" stroke-dashoffset="-330" transform="rotate(-90 944 306)"/>
    <circle cx="944" cy="306" r="96" fill="none" stroke="#fbbf24" stroke-width="32" stroke-dasharray="103 603" stroke-dashoffset="-500" transform="rotate(-90 944 306)"/>
    <text x="944" y="313" text-anchor="middle" font-family="''' + FONT + '''" font-size="22" font-weight="700" fill="#f8fafc">89</text>
    <rect x="56" y="478" width="1088" height="122" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="516" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Export &amp; Batch Import Pipeline</text>
    <rect x="84" y="534" width="210" height="44" rx="10" fill="#1e293b"/><text x="189" y="561" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">Export CSV Report</text>
    <rect x="312" y="534" width="210" height="44" rx="10" fill="#1e293b"/><text x="417" y="561" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">Export Excel Summary</text>
    <rect x="540" y="534" width="240" height="44" rx="10" fill="#38bdf8" fill-opacity="0.18" stroke="#38bdf8"/><text x="660" y="561" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#38bdf8">Validate &amp; Import Excel</text>
    '''
))


# =====================================================================
# B. SCHOLARCOMP (5 mockups — PHP, Laravel, MySQL, UML)
# =====================================================================
write_svg("scholar-landing.svg", frame(
    "ScholarComp · Landing Page",
    "D3 Final Project · Centralized scholarship and competition portal for students",
    "#818cf8",
    '''
    <rect x="56" y="138" width="1088" height="278" rx="16" fill="#171e34" stroke="#312e81"/>
    <text x="96" y="218" font-family="''' + FONT + '''" font-size="40" font-weight="700" fill="#f8fafc">Find verified scholarships</text>
    <text x="96" y="264" font-family="''' + FONT + '''" font-size="40" font-weight="700" fill="#a5b4fc">and competitions in one place.</text>
    <text x="96" y="306" font-family="''' + FONT + '''" font-size="16" fill="#cbd5e1">Structured listings with verifier review, bookmark tracking, and clear deadlines (dummy preview).</text>
    <rect x="96" y="332" width="220" height="48" rx="10" fill="#818cf8"/>
    <text x="206" y="362" text-anchor="middle" font-family="''' + FONT + '''" font-size="15" font-weight="600" fill="#0f172a">Explore Directory</text>
    <rect x="332" y="332" width="190" height="48" rx="10" fill="#1e293b" stroke="#475569"/>
    <text x="427" y="362" text-anchor="middle" font-family="''' + FONT + '''" font-size="15" fill="#e2e8f0">Student Login</text>
    <g transform="translate(56, 438)">
      <rect width="348" height="162" rx="12" fill="#0f151e" stroke="#263041"/>
      <text x="24" y="42" font-family="''' + MONO + '''" font-size="12" fill="#818cf8">STUDENT FLOW</text>
      <text x="24" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Discover &amp; Save</text>
      <text x="24" y="108" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Filter by category, level, and</text>
      <text x="24" y="128" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">track upcoming deadlines.</text>

      <rect x="370" width="348" height="162" rx="12" fill="#0f151e" stroke="#263041"/>
      <text x="394" y="42" font-family="''' + MONO + '''" font-size="12" fill="#34d399">VERIFIER FLOW</text>
      <text x="394" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Review Queue</text>
      <text x="394" y="108" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Inspect pending submissions</text>
      <text x="394" y="128" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">before public listing.</text>

      <rect x="740" width="348" height="162" rx="12" fill="#0f151e" stroke="#263041"/>
      <text x="764" y="42" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">ADMIN FLOW</text>
      <text x="764" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">RBAC Governance</text>
      <text x="764" y="108" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Manage accounts, roles,</text>
      <text x="764" y="128" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">and platform categories.</text>
    </g>
    '''
))

write_svg("scholar-directory.svg", frame(
    "ScholarComp · Scholarship & Competition Directory",
    "Browseable dummy catalog with category filters, deadline tags, and bookmark toggles",
    "#818cf8",
    '''
    <rect x="56" y="138" width="248" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="80" y="176" font-family="''' + FONT + '''" font-size="15" font-weight="600" fill="#f1f5f9">Filters</text>
    <rect x="80" y="196" width="200" height="36" rx="8" fill="#818cf8" fill-opacity="0.18"/>
    <text x="96" y="219" font-family="''' + FONT + '''" font-size="13" fill="#c7d2fe">All Listings (Dummy)</text>
    <text x="96" y="264" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Scholarships</text>
    <text x="96" y="298" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">UI/UX Competitions</text>
    <text x="96" y="332" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Data &amp; Hackathons</text>
    <text x="96" y="366" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">National Level</text>
    <g transform="translate(324, 138)">
      <rect width="400" height="220" rx="12" fill="#0f151e" stroke="#263041"/>
      <rect x="20" y="20" width="110" height="24" rx="12" fill="#818cf8" fill-opacity="0.2"/><text x="75" y="37" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" fill="#a5b4fc">SCHOLARSHIP</text>
      <text x="20" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Sample Merit Award 2026</text>
      <text x="20" y="106" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Dummy listing for directory UI demonstration.</text>
      <text x="20" y="160" font-family="''' + MONO + '''" font-size="12" fill="#34d399">Deadline: Dummy Date</text>
      <rect x="280" y="140" width="100" height="34" rx="8" fill="#1e293b"/><text x="330" y="162" text-anchor="middle" font-family="''' + FONT + '''" font-size="12" fill="#e2e8f0">Bookmark</text>

      <rect x="420" width="400" height="220" rx="12" fill="#0f151e" stroke="#263041"/>
      <rect x="440" y="20" width="110" height="24" rx="12" fill="#34d399" fill-opacity="0.2"/><text x="495" y="37" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" fill="#6ee7b7">COMPETITION</text>
      <text x="440" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Dummy Data Challenge</text>
      <text x="440" y="106" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Placeholder opportunity for filter testing.</text>
      <text x="440" y="160" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">Deadline: Upcoming</text>
      <rect x="700" y="140" width="100" height="34" rx="8" fill="#818cf8"/><text x="750" y="162" text-anchor="middle" font-family="''' + FONT + '''" font-size="12" font-weight="600" fill="#0f172a">Saved ✓</text>

      <rect y="242" width="400" height="220" rx="12" fill="#0f151e" stroke="#263041"/>
      <rect x="20" y="262" width="110" height="24" rx="12" fill="#38bdf8" fill-opacity="0.2"/><text x="75" y="279" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" fill="#7dd3fc">SCHOLARSHIP</text>
      <text x="20" y="318" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">STEM Study Grant (Mock)</text>
      <text x="20" y="348" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Fictional card illustrating eligibility tags.</text>
      <text x="20" y="402" font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">Status: Verified Mock</text>

      <rect x="420" y="242" width="400" height="220" rx="12" fill="#0f151e" stroke="#263041"/>
      <rect x="440" y="262" width="110" height="24" rx="12" fill="#f472b6" fill-opacity="0.2"/><text x="495" y="279" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" fill="#f9a8d4">COMPETITION</text>
      <text x="440" y="318" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Campus Design Sprint</text>
      <text x="440" y="348" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Dummy listing showing team competition flow.</text>
      <text x="440" y="402" font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">Status: Verified Mock</text>
    </g>
    '''
))

write_svg("scholar-student.svg", frame(
    "ScholarComp · Student Dashboard",
    "Saved bookmarks, deadline tracker, and personal shortlist view (dummy state)",
    "#818cf8",
    '''
    <g transform="translate(56, 138)">
      <rect width="340" height="120" rx="12" fill="#0f151e" stroke="#263041"/>
      <text x="24" y="36" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Saved Opportunities</text>
      <text x="24" y="88" font-family="''' + FONT + '''" font-size="40" font-weight="700" fill="#818cf8">6</text>

      <rect x="370" width="340" height="120" rx="12" fill="#0f151e" stroke="#263041"/>
      <text x="394" y="36" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Closing Soon</text>
      <text x="394" y="88" font-family="''' + FONT + '''" font-size="40" font-weight="700" fill="#fbbf24">2</text>

      <rect x="740" width="348" height="120" rx="12" fill="#0f151e" stroke="#263041"/>
      <text x="764" y="36" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Role Access</text>
      <text x="764" y="82" font-family="''' + FONT + '''" font-size="26" font-weight="700" fill="#34d399">Student</text>
    </g>
    <rect x="56" y="280" width="1088" height="320" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="318" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">My Shortlist (Synthetic Preview)</text>
    <rect x="84" y="340" width="1032" height="62" rx="10" fill="#17202f"/>
    <text x="108" y="376" font-family="''' + FONT + '''" font-size="15" font-weight="500" fill="#f1f5f9">Dummy Data Challenge 2026 · Team Track</text>
    <text x="980" y="376" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">Closing soon</text>
    <rect x="84" y="418" width="1032" height="62" rx="10" fill="#17202f"/>
    <text x="108" y="454" font-family="''' + FONT + '''" font-size="15" font-weight="500" fill="#f1f5f9">Sample Merit Award · Undergraduate</text>
    <text x="980" y="454" font-family="''' + MONO + '''" font-size="12" fill="#34d399">Verified</text>
    <rect x="84" y="496" width="1032" height="62" rx="10" fill="#17202f"/>
    <text x="108" y="532" font-family="''' + FONT + '''" font-size="15" font-weight="500" fill="#f1f5f9">Campus Design Sprint · Open Category</text>
    <text x="980" y="532" font-family="''' + MONO + '''" font-size="12" fill="#a5b4fc">Bookmarked</text>
    '''
))

write_svg("scholar-verifier.svg", frame(
    "ScholarComp · Verification Management Queue",
    "Dedicated moderator screen for reviewing submitted opportunities before publication",
    "#818cf8",
    '''
    <rect x="56" y="138" width="1088" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="178" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Pending Verification Queue (Dummy Items)</text>
    <g transform="translate(84, 204)">
      <rect width="1032" height="106" rx="12" fill="#17202f" stroke="#334155"/>
      <text x="24" y="38" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f8fafc">Submission #SUB-01 · Sample Innovation Grant</text>
      <text x="24" y="66" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Submitted by mock contributor · Missing organizer link check pending</text>
      <rect x="758" y="30" width="120" height="44" rx="9" fill="#065f46"/><text x="818" y="57" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#d1fae5">Approve</text>
      <rect x="890" y="30" width="120" height="44" rx="9" fill="#7c2d12"/><text x="950" y="57" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#ffedd5">Return</text>

      <rect y="124" width="1032" height="106" rx="12" fill="#17202f" stroke="#334155"/>
      <text x="24" y="162" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f8fafc">Submission #SUB-02 · Dummy Hackathon Track</text>
      <text x="24" y="190" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">All required fields present · Ready for verification sign-off</text>
      <rect x="758" y="154" width="120" height="44" rx="9" fill="#065f46"/><text x="818" y="181" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#d1fae5">Approve</text>
      <rect x="890" y="154" width="120" height="44" rx="9" fill="#7c2d12"/><text x="950" y="181" text-anchor="middle" font-family="''' + FONT + '''" font-size="13" font-weight="600" fill="#ffedd5">Return</text>
    </g>
    <text x="84" y="564" font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">Note: Exact black-box test pass counts are omitted until verified against the final academic report.</text>
    '''
))

write_svg("scholar-admin.svg", frame(
    "ScholarComp · Administrator Dashboard",
    "Role-based access control (RBAC) for users, verifiers, and category governance (dummy)",
    "#818cf8",
    '''
    <rect x="56" y="138" width="1088" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="176" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">User &amp; Role Management (RBAC · Synthetic)</text>
    <rect x="84" y="200" width="1032" height="42" rx="8" fill="#1e293b"/>
    <g font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">
      <text x="108" y="226">ACCOUNT</text><text x="396" y="226">ROLE</text><text x="640" y="226">ACCESS SCOPE</text><text x="940" y="226">STATUS</text>
    </g>
    <g font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">
      <text x="108" y="286">student_sample_01</text><text x="396" y="286" fill="#a5b4fc">Student</text><text x="640" y="286">Browse &amp; bookmark</text><text x="940" y="286" fill="#34d399">Active</text>
      <line x1="84" y1="308" x2="1116" y2="308" stroke="#1e293b"/>
      <text x="108" y="346">verifier_sample_01</text><text x="396" y="346" fill="#34d399">Verifier</text><text x="640" y="346">Review pending queue</text><text x="940" y="346" fill="#34d399">Active</text>
      <line x1="84" y1="368" x2="1116" y2="368" stroke="#1e293b"/>
      <text x="108" y="406">admin_sample_01</text><text x="396" y="406" fill="#fbbf24">Administrator</text><text x="640" y="406">Users, roles &amp; listings</text><text x="940" y="406" fill="#34d399">Active</text>
    </g>
    <rect x="84" y="458" width="1032" height="106" rx="12" fill="#17202f"/>
    <text x="108" y="492" font-family="''' + MONO + '''" font-size="12" fill="#818cf8">ARCHITECTURE</text>
    <text x="108" y="524" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">PHP · Laravel · MySQL · UML &amp; ERD · Black-box functional testing across all 3 role flows.</text>
    '''
))


# =====================================================================
# C. INDUSTRIAL WORKFORCE & HR SQL (5 mockups — CS50 SQL)
# =====================================================================
write_svg("sql-erd.svg", frame(
    "Industrial Workforce SQL · Conceptual ERD (9 Tables)",
    "CS50 SQL relational schema · 9 tables, 4 views, 5 explicit indexes, 2 triggers",
    "#34d399",
    '''
    <!-- Connectors -->
    <g stroke="#34d399" stroke-width="2" stroke-opacity="0.55" fill="none">
      <path d="M 300 220 L 380 220"/>
      <path d="M 600 220 L 680 220"/>
      <path d="M 900 220 L 940 220 L 940 385 L 900 385"/>
      <path d="M 490 296 L 490 340"/>
      <path d="M 200 296 L 200 340"/>
      <path d="M 490 472 L 490 500 L 200 500 L 200 472"/>
      <path d="M 790 296 L 790 340"/>
      <path d="M 600 406 L 680 406"/>
    </g>
    <!-- Row 1 -->
    <g font-family="''' + MONO + '''" font-size="12">
      <rect x="76" y="148" width="224" height="148" rx="10" fill="#0f151e" stroke="#34d399"/>
      <rect x="76" y="148" width="224" height="32" rx="10" fill="#064e3b"/><text x="92" y="169" fill="#6ee7b7" font-weight="700">departments</text>
      <text x="92" y="202" fill="#e2e8f0">PK id</text><text x="92" y="226" fill="#94a3b8">name (UNIQUE)</text><text x="92" y="250" fill="#94a3b8">cost_center</text>

      <rect x="380" y="148" width="220" height="148" rx="10" fill="#0f151e" stroke="#34d399"/>
      <rect x="380" y="148" width="220" height="32" rx="10" fill="#064e3b"/><text x="396" y="169" fill="#6ee7b7" font-weight="700">employees</text>
      <text x="396" y="202" fill="#e2e8f0">PK id</text><text x="396" y="226" fill="#94a3b8">FK department_id</text><text x="396" y="250" fill="#94a3b8">full_name, status</text><text x="396" y="274" fill="#94a3b8">hire_date, exit_date</text>

      <rect x="680" y="148" width="220" height="148" rx="10" fill="#0f151e" stroke="#38bdf8"/>
      <rect x="680" y="148" width="220" height="32" rx="10" fill="#0c4a6e"/><text x="696" y="169" fill="#7dd3fc" font-weight="700">contracts</text>
      <text x="696" y="202" fill="#e2e8f0">PK id</text><text x="696" y="226" fill="#94a3b8">FK employee_id</text><text x="696" y="250" fill="#94a3b8">start_date, end_date</text><text x="696" y="274" fill="#94a3b8">contract_type</text>

      <rect x="946" y="148" width="186" height="148" rx="10" fill="#0f151e" stroke="#fbbf24"/>
      <rect x="946" y="148" width="186" height="32" rx="10" fill="#78350f"/><text x="962" y="169" fill="#fde68a" font-weight="700">sites &amp; shifts</text>
      <text x="962" y="202" fill="#e2e8f0">sites (PK id)</text><text x="962" y="226" fill="#e2e8f0">shifts (PK id)</text><text x="962" y="250" fill="#94a3b8">start_time</text><text x="962" y="274" fill="#94a3b8">end_time</text>

      <!-- Row 2 -->
      <rect x="76" y="340" width="224" height="132" rx="10" fill="#0f151e" stroke="#94a3b8"/>
      <rect x="76" y="340" width="224" height="32" rx="10" fill="#1e293b"/><text x="92" y="361" fill="#e2e8f0" font-weight="700">leave_requests</text>
      <text x="92" y="394" fill="#e2e8f0">PK id · FK emp_id</text><text x="92" y="418" fill="#94a3b8">start_date, end_date</text><text x="92" y="442" fill="#94a3b8">approval_status</text>

      <rect x="380" y="340" width="220" height="132" rx="10" fill="#0f151e" stroke="#f87171"/>
      <rect x="380" y="340" width="220" height="32" rx="10" fill="#7f1d1d"/><text x="396" y="361" fill="#fca5a5" font-weight="700">assignments ⚡</text>
      <text x="396" y="394" fill="#e2e8f0">PK id · FK emp/site</text><text x="396" y="418" fill="#94a3b8">FK shift_id</text><text x="396" y="442" fill="#fca5a5">2 overlap triggers</text>

      <rect x="680" y="340" width="220" height="132" rx="10" fill="#0f151e" stroke="#34d399"/>
      <rect x="680" y="340" width="220" height="32" rx="10" fill="#064e3b"/><text x="696" y="361" fill="#6ee7b7" font-weight="700">attendance</text>
      <text x="696" y="394" fill="#e2e8f0">PK id · FK emp_id</text><text x="696" y="418" fill="#94a3b8">work_date, state</text><text x="696" y="442" fill="#34d399">140 synthetic rows</text>

      <rect x="946" y="340" width="186" height="132" rx="10" fill="#0f151e" stroke="#818cf8"/>
      <rect x="946" y="340" width="186" height="32" rx="10" fill="#312e81"/><text x="962" y="361" fill="#c7d2fe" font-weight="700">audit_log</text>
      <text x="962" y="394" fill="#e2e8f0">PK id</text><text x="962" y="418" fill="#94a3b8">table_name</text><text x="962" y="442" fill="#94a3b8">changed_at</text>
    </g>
    <rect x="76" y="520" width="1056" height="72" rx="10" fill="#17202f"/>
    <text x="102" y="551" font-family="''' + MONO + '''" font-size="13" fill="#6ee7b7">CONCEPTUAL ERD · Based on CS50 SQL documented counts: 9 tables · 4 views · 5 explicit indexes · 2 triggers</text>
    <text x="102" y="575" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Exact column names shown are conceptual illustrations awaiting export from the original SQL schema file.</text>
    '''
))

write_svg("sql-relations.svg", frame(
    "Industrial Workforce SQL · Schema Objects Matrix",
    "Views, explicit indexes, and write-time triggers protecting operational data",
    "#34d399",
    '''
    <g transform="translate(56, 146)">
      <rect width="348" height="444" rx="12" fill="#0f151e" stroke="#34d399"/>
      <text x="26" y="42" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#6ee7b7">4 REPORTING VIEWS</text>
      <rect x="26" y="66" width="296" height="70" rx="8" fill="#17202f"/><text x="42" y="96" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">vw_active_roster</text><text x="42" y="118" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Active staff &amp; site summary</text>
      <rect x="26" y="152" width="296" height="70" rx="8" fill="#17202f"/><text x="42" y="182" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">vw_attendance_monthly</text><text x="42" y="204" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Present / leave / absent rollup</text>
      <rect x="26" y="238" width="296" height="70" rx="8" fill="#17202f"/><text x="42" y="268" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">vw_contract_status</text><text x="42" y="290" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Contracts nearing expiration</text>
      <rect x="26" y="324" width="296" height="70" rx="8" fill="#17202f"/><text x="42" y="354" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">vw_leave_overview</text><text x="42" y="376" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Pending &amp; approved requests</text>

      <rect x="370" width="348" height="444" rx="12" fill="#0f151e" stroke="#38bdf8"/>
      <text x="396" y="42" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#7dd3fc">5 EXPLICIT INDEXES</text>
      <rect x="396" y="66" width="296" height="54" rx="8" fill="#17202f"/><text x="412" y="99" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">idx_attendance_emp_date</text>
      <rect x="396" y="134" width="296" height="54" rx="8" fill="#17202f"/><text x="412" y="167" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">idx_assignments_emp_range</text>
      <rect x="396" y="202" width="296" height="54" rx="8" fill="#17202f"/><text x="412" y="235" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">idx_contracts_end_date</text>
      <rect x="396" y="270" width="296" height="54" rx="8" fill="#17202f"/><text x="412" y="303" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">idx_employees_department</text>
      <rect x="396" y="338" width="296" height="54" rx="8" fill="#17202f"/><text x="412" y="371" font-family="''' + MONO + '''" font-size="12" fill="#e2e8f0">idx_leave_status</text>

      <rect x="740" width="348" height="444" rx="12" fill="#0f151e" stroke="#f87171"/>
      <text x="766" y="42" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#fca5a5">2 INTEGRITY TRIGGERS</text>
      <rect x="766" y="66" width="296" height="150" rx="10" fill="#7f1d1d" fill-opacity="0.28" stroke="#f87171" stroke-opacity="0.4"/>
      <text x="784" y="98" font-family="''' + MONO + '''" font-size="12" font-weight="700" fill="#fecaca">BEFORE INSERT</text>
      <text x="784" y="128" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">Rejects overlapping shift</text>
      <text x="784" y="150" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">assignments for the same</text>
      <text x="784" y="172" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">employee at write time.</text>
      <rect x="766" y="236" width="296" height="150" rx="10" fill="#7f1d1d" fill-opacity="0.28" stroke="#f87171" stroke-opacity="0.4"/>
      <text x="784" y="268" font-family="''' + MONO + '''" font-size="12" font-weight="700" fill="#fecaca">BEFORE UPDATE</text>
      <text x="784" y="298" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">Prevents editing an existing</text>
      <text x="784" y="320" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">assignment into a conflicting</text>
      <text x="784" y="342" font-family="''' + FONT + '''" font-size="13" fill="#e2e8f0">date window.</text>
    </g>
    '''
))

write_svg("sql-query.svg", frame(
    "Industrial Workforce SQL · Example Query Editor",
    "Conceptual SQL illustrating trigger enforcement and attendance rollup aggregation",
    "#34d399",
    '''
    <rect x="56" y="142" width="1088" height="456" rx="12" fill="#0b0f14" stroke="#263041"/>
    <g font-family="''' + MONO + '''" font-size="15">
      <text x="86" y="190" fill="#64748b">-- Conceptual trigger pattern preventing overlapping assignments</text>
      <text x="86" y="226"><tspan fill="#c084fc">CREATE TRIGGER</tspan> <tspan fill="#34d399">trg_no_overlap_insert</tspan></text>
      <text x="86" y="256"><tspan fill="#c084fc">BEFORE INSERT ON</tspan> <tspan fill="#7dd3fc">assignments</tspan></text>
      <text x="86" y="286"><tspan fill="#c084fc">WHEN EXISTS</tspan> (</text>
      <text x="116" y="316"><tspan fill="#c084fc">SELECT</tspan> <tspan fill="#fbbf24">1</tspan> <tspan fill="#c084fc">FROM</tspan> <tspan fill="#7dd3fc">assignments</tspan> a</text>
      <text x="116" y="346"><tspan fill="#c084fc">WHERE</tspan> a.employee_id = NEW.employee_id</text>
      <text x="142" y="376"><tspan fill="#c084fc">AND</tspan> NEW.start_date &lt;= a.end_date</text>
      <text x="142" y="406"><tspan fill="#c084fc">AND</tspan> NEW.end_date   &gt;= a.start_date</text>
      <text x="86" y="436">)</text>
      <text x="86" y="466"><tspan fill="#c084fc">BEGIN</tspan></text>
      <text x="116" y="496"><tspan fill="#c084fc">SELECT</tspan> <tspan fill="#f87171">RAISE</tspan>(ABORT, <tspan fill="#fde68a">'Overlapping assignment rejected'</tspan>);</text>
      <text x="86" y="526"><tspan fill="#c084fc">END</tspan>;</text>
    </g>
    <text x="86" y="572" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Illustrative example based on project design documentation (other coursework solutions excluded).</text>
    '''
))

write_svg("sql-results.svg", frame(
    "Industrial Workforce SQL · Query Result Table",
    "Synthetic aggregation over 10 test employees and 140 daily attendance records",
    "#34d399",
    '''
    <rect x="56" y="142" width="1088" height="456" rx="12" fill="#0f151e" stroke="#263041"/>
    <rect x="56" y="142" width="1088" height="48" rx="12" fill="#17202f"/>
    <text x="84" y="172" font-family="''' + MONO + '''" font-size="13" fill="#6ee7b7">SELECT * FROM vw_attendance_monthly ORDER BY employee_id LIMIT 5;</text>
    <rect x="84" y="214" width="1032" height="42" rx="8" fill="#1e293b"/>
    <g font-family="''' + MONO + '''" font-size="12" font-weight="700" fill="#94a3b8">
      <text x="110" y="240">EMP_ID</text><text x="270" y="240">SYNTHETIC_LABEL</text><text x="530" y="240">PRESENT</text><text x="690" y="240">LEAVE</text><text x="830" y="240">ABSENT</text><text x="970" y="240">TOTAL_ROWS</text>
    </g>
    <g font-family="''' + MONO + '''" font-size="14" fill="#e2e8f0">
      <text x="110" y="298">001</text><text x="270" y="298">Synthetic Emp A</text><text x="530" y="298" fill="#34d399">13</text><text x="690" y="298">1</text><text x="830" y="298">0</text><text x="970" y="298">14</text>
      <line x1="84" y1="318" x2="1116" y2="318" stroke="#1e293b"/>
      <text x="110" y="356">002</text><text x="270" y="356">Synthetic Emp B</text><text x="530" y="356" fill="#34d399">12</text><text x="690" y="356">1</text><text x="830" y="356" fill="#fbbf24">1</text><text x="970" y="356">14</text>
      <line x1="84" y1="376" x2="1116" y2="376" stroke="#1e293b"/>
      <text x="110" y="414">003</text><text x="270" y="414">Synthetic Emp C</text><text x="530" y="414" fill="#34d399">14</text><text x="690" y="414">0</text><text x="830" y="414">0</text><text x="970" y="414">14</text>
      <line x1="84" y1="434" x2="1116" y2="434" stroke="#1e293b"/>
      <text x="110" y="472">004</text><text x="270" y="472">Synthetic Emp D</text><text x="530" y="472" fill="#34d399">11</text><text x="690" y="472">2</text><text x="830" y="472" fill="#fbbf24">1</text><text x="970" y="472">14</text>
    </g>
    <rect x="84" y="518" width="1032" height="50" rx="10" fill="#064e3b" fill-opacity="0.35" stroke="#34d399" stroke-opacity="0.4"/>
    <text x="108" y="548" font-family="''' + MONO + '''" font-size="13" fill="#6ee7b7">Dataset footprint: 10 synthetic employees × 14 days = 140 attendance records (illustrative breakdown).</text>
    '''
))

write_svg("sql-testing.svg", frame(
    "Industrial Workforce SQL · Integrity Testing Illustration",
    "Verification showing overlapping shift INSERT rejected by database trigger",
    "#34d399",
    '''
    <rect x="56" y="148" width="526" height="444" rx="12" fill="#064e3b" fill-opacity="0.2" stroke="#34d399"/>
    <text x="84" y="192" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#6ee7b7">TEST 1 · VALID NON-OVERLAPPING SHIFT</text>
    <text x="84" y="240" font-family="''' + MONO + '''" font-size="13" fill="#e2e8f0">Existing:  2025-07-01 → 2025-07-05</text>
    <text x="84" y="272" font-family="''' + MONO + '''" font-size="13" fill="#e2e8f0">Attempt:   2025-07-06 → 2025-07-10</text>
    <rect x="84" y="316" width="210" height="34" rx="8" fill="#34d399" fill-opacity="0.85"/><text x="189" y="338" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" font-weight="700" fill="#0f172a">JUL 01 – 05</text>
    <rect x="312" y="316" width="210" height="34" rx="8" fill="#38bdf8" fill-opacity="0.85"/><text x="417" y="338" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" font-weight="700" fill="#0f172a">JUL 06 – 10</text>
    <rect x="84" y="400" width="470" height="120" rx="10" fill="#0b1510"/>
    <text x="108" y="446" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#34d399">RESULT: INSERT ACCEPTED ✓</text>
    <text x="108" y="478" font-family="''' + FONT + '''" font-size="13" fill="#a7f3d0">No overlapping window found for employee.</text>

    <rect x="618" y="148" width="526" height="444" rx="12" fill="#7f1d1d" fill-opacity="0.2" stroke="#f87171"/>
    <text x="646" y="192" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#fca5a5">TEST 2 · CONFLICTING SHIFT INSERT</text>
    <text x="646" y="240" font-family="''' + MONO + '''" font-size="13" fill="#e2e8f0">Existing:  2025-07-01 → 2025-07-05</text>
    <text x="646" y="272" font-family="''' + MONO + '''" font-size="13" fill="#fca5a5">Attempt:   2025-07-04 → 2025-07-08</text>
    <rect x="646" y="316" width="230" height="34" rx="8" fill="#34d399" fill-opacity="0.7"/><text x="735" y="338" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" font-weight="700" fill="#0f172a">JUL 01 – 05</text>
    <rect x="780" y="336" width="230" height="34" rx="8" fill="#f87171" fill-opacity="0.9"/><text x="895" y="358" text-anchor="middle" font-family="''' + MONO + '''" font-size="11" font-weight="700" fill="#0f172a">CONFLICT 04 – 08</text>
    <rect x="646" y="400" width="470" height="120" rx="10" fill="#1b0e0e"/>
    <text x="670" y="446" font-family="''' + MONO + '''" font-size="14" font-weight="700" fill="#f87171">RESULT: ABORTED BY TRIGGER ✕</text>
    <text x="670" y="478" font-family="''' + FONT + '''" font-size="13" fill="#fecaca">Error: Overlapping assignment rejected.</text>
    '''
))


# =====================================================================
# D. MOUNT DEMPO 3D TERRAIN (4 conceptual mockups)
# =====================================================================
write_svg("dempo-3d.svg", frame(
    "Mount Dempo · Conceptual 3D Terrain Visualization",
    "Stylized relief illustration · Vertical exaggeration labeled 1.35× (NOT official DEMNAS render)",
    "#10b981",
    '''
    <rect x="56" y="138" width="1088" height="462" rx="14" fill="#091318" stroke="#1e3a44"/>
    <!-- Conceptual wireframe mountain ridges -->
    <g fill="none" stroke-width="2">
      <path d="M 90 500 Q 260 460 390 380 T 620 220 T 860 370 T 1110 490" stroke="#065f46" opacity="0.6"/>
      <path d="M 90 470 Q 270 430 400 340 T 610 190 T 850 330 T 1110 460" stroke="#10b981" opacity="0.7"/>
      <path d="M 110 435 Q 290 390 420 310 T 605 170 T 835 305 T 1090 430" stroke="#34d399" opacity="0.85"/>
      <path d="M 140 400 Q 320 360 440 285 T 600 162 T 810 285 T 1060 395" stroke="#6ee7b7"/>
      <path d="M 220 365 Q 370 330 470 265 T 600 158 T 770 260 T 990 365" stroke="#a7f3d0"/>
      <path d="M 320 330 Q 430 295 510 240 T 600 160 T 720 240 T 890 328" stroke="#fde68a" opacity="0.85"/>
    </g>
    <circle cx="600" cy="160" r="8" fill="#fbbf24"/>
    <rect x="618" y="138" width="236" height="46" rx="10" fill="#0f172a" stroke="#fbbf24" opacity="0.92"/>
    <text x="634" y="166" font-family="''' + MONO + '''" font-size="12" fill="#fde68a">CONCEPTUAL SUMMIT MARKER</text>
    <rect x="82" y="162" width="268" height="96" rx="12" fill="#0f172a" fill-opacity="0.88" stroke="#334155"/>
    <text x="102" y="192" font-family="''' + MONO + '''" font-size="12" font-weight="700" fill="#6ee7b7">VERTICAL EXAGGERATION</text>
    <text x="102" y="232" font-family="''' + FONT + '''" font-size="30" font-weight="700" fill="#f8fafc">1.35×</text>
    <rect x="82" y="514" width="1036" height="62" rx="10" fill="#1e293b" fill-opacity="0.9"/>
    <text x="106" y="550" font-family="''' + FONT + '''" font-size="13" fill="#fde68a">Disclaimer: Conceptual illustration only — NOT real DEMNAS output and NOT an official hazard or evacuation map.</text>
    ''',
    badge="CONCEPTUAL GIS"
))

write_svg("dempo-elevation.svg", frame(
    "Mount Dempo · Conceptual Elevation Map",
    "Illustrative hypsometric tint bands with synthetic elevation cross-section profile",
    "#10b981",
    '''
    <rect x="56" y="138" width="760" height="462" rx="12" fill="#0b1a20" stroke="#1e3a44"/>
    <ellipse cx="436" cy="368" rx="310" ry="188" fill="#064e3b" opacity="0.75"/>
    <ellipse cx="436" cy="368" rx="240" ry="145" fill="#059669" opacity="0.7"/>
    <ellipse cx="436" cy="368" rx="172" ry="104" fill="#34d399" opacity="0.65"/>
    <ellipse cx="436" cy="364" rx="108" ry="66" fill="#fbbf24" opacity="0.7"/>
    <ellipse cx="436" cy="360" rx="52" ry="32" fill="#fef08a" opacity="0.88"/>
    <line x1="120" y1="364" x2="752" y2="364" stroke="#f8fafc" stroke-dasharray="8 6" stroke-width="1.5"/>
    <text x="128" y="352" font-family="''' + MONO + '''" font-size="11" fill="#f8fafc">A ———— PROFILE TRANSECT ———— B</text>
    <rect x="836" y="138" width="308" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="862" y="176" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Elevation Ramp (Illustrative)</text>
    <defs>
      <linearGradient id="elevRamp" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#064e3b"/><stop offset="40%" stop-color="#10b981"/>
        <stop offset="75%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#fef08a"/>
      </linearGradient>
    </defs>
    <rect x="862" y="206" width="34" height="220" rx="8" fill="url(#elevRamp)"/>
    <g font-family="''' + MONO + '''" font-size="12" fill="#cbd5e1">
      <text x="912" y="220">Peak Band (High)</text>
      <text x="912" y="294">Upper Slope</text>
      <text x="912" y="366">Mid Elevation</text>
      <text x="912" y="424">Base Foothills</text>
    </g>
    <polyline points="862,538 908,522 954,486 992,462 1034,492 1084,524 1118,542" fill="none" stroke="#34d399" stroke-width="3"/>
    <text x="862" y="576" font-family="''' + MONO + '''" font-size="11" fill="#94a3b8">Illustrative transect · Not survey data</text>
    ''',
    badge="CONCEPTUAL GIS"
))

write_svg("dempo-contour.svg", frame(
    "Mount Dempo · Contour Line Study",
    "Stylized isoline intervals representing conceptual terrain steepness and ridge geometry",
    "#10b981",
    '''
    <rect x="56" y="138" width="1088" height="462" rx="12" fill="#0d1417" stroke="#263041"/>
    <g fill="none" stroke="#34d399" stroke-opacity="0.72" stroke-width="1.6">
      <ellipse cx="600" cy="368" rx="450" ry="190"/>
      <ellipse cx="595" cy="364" rx="390" ry="164" stroke-opacity="0.8"/>
      <ellipse cx="590" cy="360" rx="330" ry="138"/>
      <ellipse cx="585" cy="356" rx="270" ry="114"/>
      <ellipse cx="580" cy="354" rx="210" ry="88" stroke="#6ee7b7"/>
      <ellipse cx="578" cy="352" rx="152" ry="64" stroke="#6ee7b7"/>
      <ellipse cx="576" cy="352" rx="96" ry="40" stroke="#fde68a"/>
      <ellipse cx="576" cy="352" rx="44" ry="18" stroke="#fde68a"/>
    </g>
    <text x="92" y="182" font-family="''' + MONO + '''" font-size="12" fill="#6ee7b7">N ↑</text>
    <line x1="92" y1="560" x2="292" y2="560" stroke="#cbd5e1" stroke-width="2"/>
    <text x="92" y="546" font-family="''' + MONO + '''" font-size="11" fill="#cbd5e1">CONCEPTUAL SCALE BAR (ILLUSTRATIVE)</text>
    <text x="1110" y="560" text-anchor="end" font-family="''' + MONO + '''" font-size="11" fill="#94a3b8">Not for navigation or hazard assessment</text>
    ''',
    badge="CONCEPTUAL GIS"
))

write_svg("dempo-spatial.svg", frame(
    "Mount Dempo · Spatial Slope Analysis (Conceptual)",
    "Illustrative slope classification grid demonstrating QGIS raster workflow",
    "#10b981",
    '''
    <rect x="56" y="138" width="1088" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <g transform="translate(88, 174)">
      <rect width="128" height="106" rx="6" fill="#064e3b"/><rect x="136" width="128" height="106" rx="6" fill="#047857"/>
      <rect x="272" width="128" height="106" rx="6" fill="#10b981"/><rect x="408" width="128" height="106" rx="6" fill="#34d399"/>
      <rect x="544" width="128" height="106" rx="6" fill="#10b981"/><rect x="680" width="128" height="106" rx="6" fill="#047857"/>
      <rect y="114" width="128" height="106" rx="6" fill="#047857"/><rect x="136" y="114" width="128" height="106" rx="6" fill="#fbbf24"/>
      <rect x="272" y="114" width="128" height="106" rx="6" fill="#f97316"/><rect x="408" y="114" width="128" height="106" rx="6" fill="#ef4444"/>
      <rect x="544" y="114" width="128" height="106" rx="6" fill="#f97316"/><rect x="680" y="114" width="128" height="106" rx="6" fill="#fbbf24"/>
      <rect y="228" width="128" height="106" rx="6" fill="#064e3b"/><rect x="136" y="228" width="128" height="106" rx="6" fill="#10b981"/>
      <rect x="272" y="228" width="128" height="106" rx="6" fill="#fbbf24"/><rect x="408" y="228" width="128" height="106" rx="6" fill="#fbbf24"/>
      <rect x="544" y="228" width="128" height="106" rx="6" fill="#10b981"/><rect x="680" y="228" width="128" height="106" rx="6" fill="#064e3b"/>
    </g>
    <rect x="920" y="174" width="194" height="334" rx="10" fill="#17202f"/>
    <text x="942" y="208" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#f1f5f9">Slope Class</text>
    <rect x="942" y="228" width="18" height="18" rx="4" fill="#064e3b"/><text x="970" y="242" font-family="''' + FONT + '''" font-size="12" fill="#cbd5e1">Gentle</text>
    <rect x="942" y="264" width="18" height="18" rx="4" fill="#10b981"/><text x="970" y="278" font-family="''' + FONT + '''" font-size="12" fill="#cbd5e1">Moderate</text>
    <rect x="942" y="300" width="18" height="18" rx="4" fill="#fbbf24"/><text x="970" y="314" font-family="''' + FONT + '''" font-size="12" fill="#cbd5e1">Steep</text>
    <rect x="942" y="336" width="18" height="18" rx="4" fill="#ef4444"/><text x="970" y="350" font-family="''' + FONT + '''" font-size="12" fill="#cbd5e1">Very Steep</text>
    <text x="942" y="468" font-family="''' + MONO + '''" font-size="10" fill="#94a3b8">Illustrative grid</text>
    ''',
    badge="CONCEPTUAL GIS"
))


# =====================================================================
# E. D-REBOOK & BPJS KESEHATAN DASHBOARD (6 simulation mockups)
# =====================================================================
write_svg("drebook-workflow.svg", frame(
    "D-Rebook · Healthcare Partner Reporting & Feedback",
    "Internship project concept (PHP, Laravel, MySQL, Tailwind CSS) · Synthetic UI, zero real facility data",
    "#0ea5e9",
    '''
    <rect x="56" y="138" width="1088" height="114" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="86" y="182" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Structured Partner Feedback Workflow (Simulated)</text>
    <g font-family="''' + MONO + '''" font-size="12">
      <rect x="86" y="200" width="210" height="32" rx="8" fill="#0ea5e9" fill-opacity="0.2"/><text x="191" y="221" text-anchor="middle" fill="#7dd3fc">1. Partner Submit</text>
      <text x="312" y="221" fill="#64748b">→</text>
      <rect x="336" y="200" width="210" height="32" rx="8" fill="#fbbf24" fill-opacity="0.2"/><text x="441" y="221" text-anchor="middle" fill="#fde68a">2. Branch Triage</text>
      <text x="562" y="221" fill="#64748b">→</text>
      <rect x="586" y="200" width="210" height="32" rx="8" fill="#818cf8" fill-opacity="0.2"/><text x="691" y="221" text-anchor="middle" fill="#c7d2fe">3. Investigation</text>
      <text x="812" y="221" fill="#64748b">→</text>
      <rect x="836" y="200" width="210" height="32" rx="8" fill="#34d399" fill-opacity="0.2"/><text x="941" y="221" text-anchor="middle" fill="#6ee7b7">4. Verified Response</text>
    </g>
    <rect x="56" y="272" width="1088" height="328" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="86" y="312" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Simulated Feedback Categories</text>
    <g font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">
      <rect x="86" y="336" width="1028" height="62" rx="10" fill="#17202f"/><text x="112" y="372">Sample Report A · Generic service coordination inquiry</text><text x="970" y="372" font-family="''' + MONO + '''" font-size="12" fill="#34d399">Resolved (Mock)</text>
      <rect x="86" y="414" width="1028" height="62" rx="10" fill="#17202f"/><text x="112" y="450">Sample Report B · Documentation format clarification</text><text x="970" y="450" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">In Review (Mock)</text>
      <rect x="86" y="492" width="1028" height="62" rx="10" fill="#17202f"/><text x="112" y="528">Sample Report C · Scheduled credentialing follow-up</text><text x="970" y="528" font-family="''' + MONO + '''" font-size="12" fill="#7dd3fc">Logged (Mock)</text>
    </g>
    ''',
    badge="SIMULATED · NO INTERNAL DATA"
))

write_svg("drebook-feedback.svg", frame(
    "D-Rebook · Feedback Ticket Queue",
    "Conceptual review panel illustrating status tracking and black-box tested form flows",
    "#0ea5e9",
    '''
    <rect x="56" y="138" width="600" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="176" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Feedback Queue (Synthetic)</text>
    <rect x="84" y="198" width="544" height="90" rx="10" fill="#17202f" stroke="#0ea5e9"/>
    <text x="108" y="232" font-family="''' + MONO + '''" font-size="12" fill="#7dd3fc">TICKET-DEMO-01 · Open</text>
    <text x="108" y="262" font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">Generic partner reporting format question</text>
    <rect x="84" y="304" width="544" height="90" rx="10" fill="#17202f"/>
    <text x="108" y="338" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">TICKET-DEMO-02 · In Progress</text>
    <text x="108" y="368" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Synthetic status update example</text>
    <rect x="678" y="138" width="466" height="462" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="706" y="176" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Ticket Detail (Zero Real Data)</text>
    <text x="706" y="224" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">No real healthcare facility names, patient</text>
    <text x="706" y="248" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">identities, or internal agency records are</text>
    <text x="706" y="272" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">displayed in this public portfolio preview.</text>
    <rect x="706" y="318" width="410" height="44" rx="10" fill="#0ea5e9"/><text x="911" y="346" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0f172a">Update Status (Simulation)</text>
    ''',
    badge="SIMULATED · NO INTERNAL DATA"
))

write_svg("drebook-erd.svg", frame(
    "D-Rebook · Conceptual System & ERD Outline",
    "Team analysis artifacts: flowcharts, database design, ERD, and UI/UX prototypes",
    "#0ea5e9",
    '''
    <rect x="56" y="156" width="1088" height="432" rx="12" fill="#0f151e" stroke="#263041"/>
    <g font-family="''' + MONO + '''" font-size="13">
      <rect x="112" y="228" width="220" height="140" rx="10" fill="#17202f" stroke="#0ea5e9"/><text x="136" y="264" fill="#7dd3fc" font-weight="700">users (roles)</text><text x="136" y="300" fill="#cbd5e1">PK id</text><text x="136" y="328" fill="#94a3b8">role_type</text>
      <rect x="488" y="228" width="240" height="140" rx="10" fill="#17202f" stroke="#34d399"/><text x="512" y="264" fill="#6ee7b7" font-weight="700">feedback_reports</text><text x="512" y="300" fill="#cbd5e1">PK id · FK user_id</text><text x="512" y="328" fill="#94a3b8">category, status</text>
      <rect x="884" y="228" width="210" height="140" rx="10" fill="#17202f" stroke="#fbbf24"/><text x="908" y="264" fill="#fde68a" font-weight="700">follow_ups</text><text x="908" y="300" fill="#cbd5e1">PK id · FK report_id</text><text x="908" y="328" fill="#94a3b8">notes, updated_at</text>
      <line x1="332" y1="298" x2="488" y2="298" stroke="#0ea5e9" stroke-width="2"/>
      <line x1="728" y1="298" x2="884" y2="298" stroke="#34d399" stroke-width="2"/>
    </g>
    <text x="112" y="458" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Conceptual overview reflecting requirements observation, user interviews, ERD design, and black-box testing.</text>
    ''',
    badge="CONCEPTUAL ARCHITECTURE"
))

write_svg("bpjs-dashboard.svg", frame(
    "Service Quality Dashboard · Simulated Looker Studio Layout",
    "100% synthetic demonstration inspired by internship reporting patterns · ZERO real BPJS data",
    "#22c55e",
    '''
    <g transform="translate(56, 138)">
      <rect width="256" height="106" rx="12" fill="#0f151e" stroke="#263041"/><text x="20" y="32" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Records Reviewed (Sim)</text><text x="20" y="78" font-family="''' + FONT + '''" font-size="34" font-weight="700" fill="#f8fafc">100%</text>
      <rect x="276" width="256" height="106" rx="12" fill="#0f151e" stroke="#263041"/><text x="296" y="32" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Validation Checks (Sim)</text><text x="296" y="78" font-family="''' + FONT + '''" font-size="34" font-weight="700" fill="#22c55e">OK</text>
      <rect x="552" width="256" height="106" rx="12" fill="#0f151e" stroke="#263041"/><text x="572" y="32" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Reporting Cycle</text><text x="572" y="74" font-family="''' + FONT + '''" font-size="28" font-weight="700" fill="#38bdf8">Monthly</text>
      <rect x="828" width="260" height="106" rx="12" fill="#0f151e" stroke="#263041"/><text x="848" y="32" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Data Status</text><text x="848" y="74" font-family="''' + FONT + '''" font-size="24" font-weight="700" fill="#fbbf24">Simulated</text>
    </g>
    <rect x="56" y="264" width="668" height="334" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="82" y="302" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Regional Reporting Completeness (Dummy Trend)</text>
    <polyline points="94,504 188,468 282,452 376,416 470,404 564,376 664,352" fill="none" stroke="#22c55e" stroke-width="4" stroke-linecap="round"/>
    <line x1="86" y1="538" x2="690" y2="538" stroke="#334155"/>
    <rect x="744" y="264" width="400" height="334" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="770" y="302" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Documentation Scope</text>
    <text x="770" y="346" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">• Facility record validation (Excel)</text>
    <text x="770" y="384" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">• Looker Studio dashboards</text>
    <text x="770" y="422" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">• Administrative archives</text>
    <text x="770" y="460" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">• Credentialing workflow notes</text>
    <rect x="770" y="498" width="346" height="68" rx="10" fill="#1e293b"/>
    <text x="790" y="528" font-family="''' + MONO + '''" font-size="11" fill="#fde68a">CONFIDENTIALITY NOTICE</text>
    <text x="790" y="548" font-family="''' + FONT + '''" font-size="11" fill="#cbd5e1">Zero internal data or patient info shown.</text>
    ''',
    badge="SYNTHETIC SIMULATION"
))

write_svg("bpjs-validation.svg", frame(
    "Service Quality Dashboard · Data Validation Checklist",
    "Generic illustrative QA table for checking completeness before regional reporting",
    "#22c55e",
    '''
    <rect x="56" y="142" width="1088" height="454" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="182" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Synthetic Record Validation Checklist</text>
    <g font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">
      <rect x="84" y="212" width="1032" height="68" rx="10" fill="#17202f"/><text x="112" y="252">Sample Batch A · Format consistency check</text><text x="970" y="252" font-family="''' + MONO + '''" font-size="12" fill="#22c55e">PASS (Mock)</text>
      <rect x="84" y="298" width="1032" height="68" rx="10" fill="#17202f"/><text x="112" y="338">Sample Batch B · Duplicate record detection</text><text x="970" y="338" font-family="''' + MONO + '''" font-size="12" fill="#22c55e">PASS (Mock)</text>
      <rect x="84" y="384" width="1032" height="68" rx="10" fill="#17202f"/><text x="112" y="424">Sample Batch C · Missing field verification</text><text x="970" y="424" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">REVIEW (Mock)</text>
      <rect x="84" y="470" width="1032" height="68" rx="10" fill="#17202f"/><text x="112" y="510">Sample Batch D · Monthly reconciliation log</text><text x="970" y="510" font-family="''' + MONO + '''" font-size="12" fill="#22c55e">PASS (Mock)</text>
    </g>
    ''',
    badge="SYNTHETIC SIMULATION"
))

write_svg("bpjs-credentialing.svg", frame(
    "Service Quality Dashboard · Documentation Tracker Concept",
    "Generic tracker illustrating equipment status & workflow logging (no real facilities)",
    "#22c55e",
    '''
    <rect x="56" y="142" width="1088" height="454" rx="12" fill="#0f151e" stroke="#263041"/>
    <text x="84" y="182" font-family="''' + FONT + '''" font-size="16" font-weight="600" fill="#f1f5f9">Visit &amp; Equipment Log Template (Illustrative)</text>
    <g transform="translate(84, 218)">
      <rect width="320" height="220" rx="12" fill="#17202f"/><text x="24" y="40" font-family="''' + MONO + '''" font-size="12" fill="#22c55e">STEP 01</text><text x="24" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Checklist Prep</text><text x="24" y="114" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Standardize physical and digital</text><text x="24" y="136" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">documentation folders.</text>
      <rect x="356" width="320" height="220" rx="12" fill="#17202f"/><text x="380" y="40" font-family="''' + MONO + '''" font-size="12" fill="#38bdf8">STEP 02</text><text x="380" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Status Logging</text><text x="380" y="114" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Record workflow observations and</text><text x="380" y="136" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">equipment readiness notes.</text>
      <rect x="712" width="320" height="220" rx="12" fill="#17202f"/><text x="736" y="40" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">STEP 03</text><text x="736" y="76" font-family="''' + FONT + '''" font-size="18" font-weight="600" fill="#f1f5f9">Archive &amp; Sync</text><text x="736" y="114" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">Update consolidated summary for</text><text x="736" y="136" font-family="''' + FONT + '''" font-size="13" fill="#94a3b8">internal team review.</text>
    </g>
    <text x="84" y="516" font-family="''' + MONO + '''" font-size="12" fill="#94a3b8">Confidentiality safe: generic procedural template only — zero agency records reproduced.</text>
    ''',
    badge="SYNTHETIC SIMULATION"
))


# =====================================================================
# F. WHISPER (5 mockups — Composer, Preview, Success, Admin Inbox, Error)
# =====================================================================
write_svg("whisper-composer.svg", frame(
    "Whisper · Anonymous Message Composer",
    "Local memory-only draft composer with live character counter and privacy note",
    "#70baff",
    '''
    <rect x="260" y="148" width="680" height="444" rx="18" fill="#131922" stroke="#2f3b4f"/>
    <text x="300" y="198" font-family="''' + FONT + '''" font-size="22" font-weight="600" fill="#f8fafc">Whisper (Local Preview)</text>
    <rect x="300" y="218" width="600" height="46" rx="10" fill="#1e293b"/>
    <text x="320" y="246" font-family="''' + FONT + '''" font-size="13" fill="#cbd5e1">Simulation only · Draft stays in memory and clears when closed.</text>
    <rect x="300" y="284" width="600" height="196" rx="12" fill="#0b0f14" stroke="#334155"/>
    <text x="324" y="324" font-family="''' + FONT + '''" font-size="16" fill="#e2e8f0">Great progress on the portfolio case studies —</text>
    <text x="324" y="352" font-family="''' + FONT + '''" font-size="16" fill="#e2e8f0">the database integrity trigger example is clear.</text>
    <text x="300" y="528" font-family="''' + MONO + '''" font-size="13" fill="#94a3b8">91 / 1000</text>
    <rect x="720" y="502" width="180" height="44" rx="10" fill="#f1f5f9"/><text x="810" y="529" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0f172a">Review note</text>
    ''',
    badge="LOCAL SIMULATION"
))

write_svg("whisper-preview.svg", frame(
    "Whisper · Message Review Step",
    "Separate drafting from sending so writers can reread and edit before submitting",
    "#70baff",
    '''
    <rect x="260" y="148" width="680" height="444" rx="18" fill="#131922" stroke="#2f3b4f"/>
    <text x="300" y="198" font-family="''' + FONT + '''" font-size="22" font-weight="600" fill="#f8fafc">Review before sending</text>
    <rect x="300" y="232" width="600" height="226" rx="14" fill="#0d1117" stroke="#70baff" stroke-opacity="0.5"/>
    <text x="328" y="278" font-family="''' + FONT + '''" font-size="17" fill="#f1f5f9">Great progress on the portfolio case studies —</text>
    <text x="328" y="308" font-family="''' + FONT + '''" font-size="17" fill="#f1f5f9">the database integrity trigger example is clear.</text>
    <rect x="300" y="492" width="130" height="46" rx="10" fill="#1e293b"/><text x="365" y="520" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">Edit</text>
    <rect x="700" y="492" width="200" height="46" rx="10" fill="#70baff"/><text x="800" y="520" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0f172a">Simulate send</text>
    ''',
    badge="LOCAL SIMULATION"
))

write_svg("whisper-success.svg", frame(
    "Whisper · Success State Simulation",
    "Explicitly distinguishes local simulation from real backend message delivery",
    "#34d399",
    '''
    <rect x="260" y="148" width="680" height="444" rx="18" fill="#131922" stroke="#34d399" stroke-opacity="0.5"/>
    <circle cx="600" cy="274" r="46" fill="#064e3b"/><text x="600" y="286" text-anchor="middle" font-family="''' + FONT + '''" font-size="38" fill="#6ee7b7">✓</text>
    <text x="600" y="366" text-anchor="middle" font-family="''' + FONT + '''" font-size="26" font-weight="700" fill="#f8fafc">Preview complete</text>
    <text x="600" y="406" text-anchor="middle" font-family="''' + FONT + '''" font-size="15" fill="#94a3b8">No message was sent, logged, or stored.</text>
    <text x="600" y="432" text-anchor="middle" font-family="''' + FONT + '''" font-size="15" fill="#94a3b8">Your local draft has been cleared from memory.</text>
    <rect x="438" y="482" width="166" height="46" rx="10" fill="#f1f5f9"/><text x="521" y="510" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0f172a">Write another</text>
    <rect x="620" y="482" width="142" height="46" rx="10" fill="#1e293b"/><text x="691" y="510" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">Close</text>
    ''',
    badge="SIMULATED SUCCESS"
))

write_svg("whisper-inbox.svg", frame(
    "Whisper · Admin Inbox Dashboard (Demo)",
    "Isolated synthetic inbox with search, read/unread stats, pagination, and content manager",
    "#70baff",
    '''
    <g transform="translate(56, 138)">
      <rect width="256" height="96" rx="12" fill="#0f151e" stroke="#263041"/><text x="20" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Total Messages</text><text x="20" y="74" font-family="''' + FONT + '''" font-size="32" font-weight="700" fill="#f8fafc">7</text>
      <rect x="276" width="256" height="96" rx="12" fill="#0f151e" stroke="#263041"/><text x="296" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Unread</text><text x="296" y="74" font-family="''' + FONT + '''" font-size="32" font-weight="700" fill="#fbbf24">4</text>
      <rect x="552" width="256" height="96" rx="12" fill="#0f151e" stroke="#263041"/><text x="572" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Read</text><text x="572" y="74" font-family="''' + FONT + '''" font-size="32" font-weight="700" fill="#34d399">3</text>
      <rect x="828" width="260" height="96" rx="12" fill="#0f151e" stroke="#263041"/><text x="848" y="30" font-family="''' + FONT + '''" font-size="12" fill="#94a3b8">Backend Mode</text><text x="848" y="68" font-family="''' + FONT + '''" font-size="22" font-weight="700" fill="#70baff">Mock Demo</text>
    </g>
    <rect x="56" y="256" width="1088" height="340" rx="12" fill="#0f151e" stroke="#263041"/>
    <rect x="84" y="280" width="420" height="40" rx="9" fill="#17202f"/><text x="104" y="306" font-family="''' + FONT + '''" font-size="13" fill="#64748b">Search synthetic messages...</text>
    <rect x="84" y="340" width="1032" height="66" rx="10" fill="#17202f" stroke="#70baff"/><text x="112" y="378" font-family="''' + FONT + '''" font-size="14" fill="#f1f5f9">Synthetic note · Curious about the HR exit-date validation rule</text><text x="1000" y="378" font-family="''' + MONO + '''" font-size="12" fill="#fbbf24">Unread</text>
    <rect x="84" y="422" width="1032" height="66" rx="10" fill="#17202f"/><text x="112" y="460" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Synthetic note · Clean dark/light toggle and calm typography</text><text x="1000" y="460" font-family="''' + MONO + '''" font-size="12" fill="#34d399">Read</text>
    <rect x="84" y="504" width="1032" height="66" rx="10" fill="#17202f"/><text x="112" y="542" font-family="''' + FONT + '''" font-size="14" fill="#cbd5e1">Synthetic note · Trigger-based overlap checks are practical</text><text x="1000" y="542" font-family="''' + MONO + '''" font-size="12" fill="#34d399">Read</text>
    ''',
    badge="ADMIN DEMO · SYNTHETIC"
))

write_svg("whisper-error.svg", frame(
    "Whisper · Error & Retry State Simulation",
    "Preserves the user's in-memory draft during failures and guards against double-clicks",
    "#f87171",
    '''
    <rect x="260" y="148" width="680" height="444" rx="18" fill="#131922" stroke="#f87171" stroke-opacity="0.55"/>
    <text x="300" y="198" font-family="''' + FONT + '''" font-size="22" font-weight="600" fill="#f8fafc">Retry simulation</text>
    <rect x="300" y="232" width="600" height="148" rx="12" fill="#0d1117" stroke="#334155"/>
    <text x="326" y="280" font-family="''' + FONT + '''" font-size="16" fill="#e2e8f0">Draft stays intact right here if a connection fails.</text>
    <text x="326" y="310" font-family="''' + FONT + '''" font-size="16" fill="#e2e8f0">No duplicate submissions are sent while retrying.</text>
    <rect x="300" y="400" width="600" height="62" rx="10" fill="#7f1d1d" fill-opacity="0.38" stroke="#f87171" stroke-opacity="0.6"/>
    <text x="324" y="436" font-family="''' + FONT + '''" font-size="14" fill="#fecaca">⚠ Simulated connection error. Your draft is safe to retry.</text>
    <rect x="300" y="492" width="130" height="46" rx="10" fill="#1e293b"/><text x="365" y="520" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" fill="#e2e8f0">Edit</text>
    <rect x="680" y="492" width="220" height="46" rx="10" fill="#f1f5f9"/><text x="790" y="520" text-anchor="middle" font-family="''' + FONT + '''" font-size="14" font-weight="600" fill="#0f172a">↻ Retry simulation</text>
    ''',
    badge="SIMULATED ERROR STATE"
))


# =====================================================================
# G. 2 EDITORIAL GALLERY ARTWORKS (to bring Gallery to 10 diverse themes)
# =====================================================================
write_svg("gallery-industrial.svg", '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="Abstract industrial systems illustration">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#1e293b"/><stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/><stop offset="100%" stop-color="#fbbf24" stop-opacity="0.45"/>
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="url(#sky)"/>
  <circle cx="580" cy="210" r="110" fill="#fbbf24" opacity="0.16"/>
  <rect x="90" y="410" width="120" height="390" fill="#0b1220"/>
  <rect x="230" y="340" width="90" height="460" fill="#111827"/>
  <rect x="340" y="460" width="180" height="340" fill="#0f172a"/>
  <rect x="540" y="290" width="76" height="510" fill="#0b1220"/>
  <rect x="636" y="370" width="100" height="430" fill="#111827"/>
  <line x1="90" y1="410" x2="736" y2="410" stroke="url(#glow)" stroke-width="4"/>
  <g fill="#fbbf24" opacity="0.65">
    <rect x="115" y="450" width="12" height="12"/><rect x="145" y="450" width="12" height="12"/><rect x="175" y="450" width="12" height="12"/>
    <rect x="560" y="330" width="10" height="10"/><rect x="586" y="330" width="10" height="10"/><rect x="560" y="365" width="10" height="10"/>
  </g>
  <g fill="#38bdf8" opacity="0.55">
    <rect x="252" y="380" width="12" height="12"/><rect x="282" y="380" width="12" height="12"/><rect x="252" y="420" width="12" height="12"/>
    <rect x="380" y="510" width="14" height="14"/><rect x="420" y="510" width="14" height="14"/><rect x="460" y="510" width="14" height="14"/>
  </g>
  <text x="52" y="760" font-family="''' + MONO + '''" font-size="16" fill="#94a3b8" opacity="0.8">INDUSTRIAL SYSTEMS · ILLUSTRATIVE ARTWORK</text>
</svg>''', gallery=True)

write_svg("gallery-code.svg", '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="Abstract programming and data workflow artwork">
  <rect width="800" height="800" fill="#0d1117"/>
  <rect x="76" y="130" width="648" height="540" rx="24" fill="#161b22" stroke="#30363d" stroke-width="2"/>
  <circle cx="122" cy="176" r="10" fill="#f87171"/><circle cx="154" cy="176" r="10" fill="#fbbf24"/><circle cx="186" cy="176" r="10" fill="#34d399"/>
  <line x1="76" y1="214" x2="724" y2="214" stroke="#30363d" stroke-width="2"/>
  <g font-family="''' + MONO + '''" font-size="22">
    <text x="116" y="280" fill="#818cf8">SELECT</text><text x="218" y="280" fill="#e2e8f0">role, count(*)</text>
    <text x="116" y="324" fill="#818cf8">FROM</text><text x="190" y="324" fill="#34d399">systems_portfolio</text>
    <text x="116" y="368" fill="#818cf8">WHERE</text><text x="206" y="368" fill="#fbbf24">integrity = TRUE</text>
    <text x="116" y="412" fill="#818cf8">GROUP BY</text><text x="242" y="412" fill="#e2e8f0">role;</text>
  </g>
  <rect x="116" y="476" width="568" height="128" rx="14" fill="#0d1117" stroke="#263041"/>
  <polyline points="150,572 246,536 340,550 434,512 528,524 646,496" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
  <text x="52" y="760" font-family="''' + MONO + '''" font-size="16" fill="#94a3b8" opacity="0.8">TECHNOLOGY &amp; DATA · ILLUSTRATIVE ARTWORK</text>
</svg>''', gallery=True)

print(f"Generated {len(list(OUT.glob('*.svg')))} project mockups and {len(list(GAL_OUT.glob('*.svg')))} gallery artworks.")
