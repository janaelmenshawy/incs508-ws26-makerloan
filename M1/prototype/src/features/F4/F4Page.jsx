// OWNER: Member 4. Build only inside this folder.
// F4 Safety briefing control: R10 record, R11 check-out safety check, R12 append-only register.
import './registerF4.js'
import './F4.css'
import BriefingRegister from './BriefingRegister.jsx'
import EligibilityCheck from './EligibilityCheck.jsx'
import RecordBriefingForm from './RecordBriefingForm.jsx'

export default function F4Page() {
  return (
    <div className="f4-page">
      <h2>Safety briefing control</h2>
      <EligibilityCheck />
      <RecordBriefingForm />
      <BriefingRegister />
    </div>
  )
}
