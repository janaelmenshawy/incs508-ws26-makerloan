// OWNER: Member 4. F4 Safety Briefing Control (R10-R12).
import './registerF4.js'
import BriefingRegister from './BriefingRegister.jsx'
import EligibilityCheck from './EligibilityCheck.jsx'
import RecordBriefingForm from './RecordBriefingForm.jsx'
import './F4.css'

export default function F4Page() {
  return (
    <div className="f4-page">
      <h2>Safety briefing control</h2>
      <p className="f4-muted">
        Items flagged as needing a briefing go out only to borrowers whose latest briefing for that category is still valid (BR07).
      </p>
      <RecordBriefingForm />
      <EligibilityCheck />
      <BriefingRegister />
    </div>
  )
}
