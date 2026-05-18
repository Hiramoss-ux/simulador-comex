import { Fragment } from 'react';

export default function DuimpWizardSteps({ steps, currentStep, onSelectStep }) {
  return (
    <div className="gov-steps">
      {steps.map((item, index) => (
        <Fragment key={item.num}>
          <div
            className={`gov-step ${currentStep === item.num ? 'active' : currentStep > item.num ? 'completed' : ''}`}
            onClick={() => currentStep > item.num && onSelectStep(item.num)}
          >
            <div className="gov-step-number">{currentStep > item.num ? '✓' : item.num}</div>
            <span className="gov-step-label">{item.label}</span>
          </div>
          {index < steps.length - 1 && (
            <div className={`gov-step-connector ${currentStep > item.num ? 'completed' : ''}`} />
          )}
        </Fragment>
      ))}
    </div>
  );
}
