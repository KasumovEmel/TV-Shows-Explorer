export interface TicketStepperProps {
  label: string;
  steps: { id: string; label: string }[];
  activePosition: number;
  activeLabelId: string;
}
