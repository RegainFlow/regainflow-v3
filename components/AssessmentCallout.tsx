import ClosingCTA from "./ClosingCTA";

export default function AssessmentCallout({hook,measure}:{hook:string;measure:string}) {
  return <ClosingCTA id="assessment" industry hook={hook} measure={measure} />;
}
