// OWNER: Member 4. Build only inside this folder.
// F4 Safety briefing control (team plan numbering):
//   R10 check-out refusal without a valid briefing, R11 recording briefings and authorizing recorders,
//   R12 role-based access to briefing records and loan histories.
import './registerF4.js'
import './F4.css'
import AuthorizeRecorders from './AuthorizeRecorders.jsx'
import BriefingRegister from './BriefingRegister.jsx'
import EligibilityCheck from './EligibilityCheck.jsx'
import LoanHistory from './LoanHistory.jsx'
import RecordBriefingForm from './RecordBriefingForm.jsx'
import RoleAccessTable from './RoleAccessTable.jsx'

export default function F4Page() {
  return (
    <div className="f4-page">
      <h2>Safety briefing control</h2>
      <EligibilityCheck />
      <RecordBriefingForm />
      <AuthorizeRecorders />
      <BriefingRegister />
      <LoanHistory />
      <RoleAccessTable />
    </div>
  )
}
