import noEagerTranslations from "./rules/no-eager-translations"
import noFunctionWithoutLogging from "./rules/no-function-without-logging"
import noMissingTranslations from "./rules/no-missing-translations"
import noSlowAbsenceCheckInWaitFor from "./rules/no-slow-absence-check-in-waitfor"

const rules = {
  "no-eager-translations": noEagerTranslations,
  "no-function-without-logging": noFunctionWithoutLogging,
  'no-missing-translations': noMissingTranslations,
  "no-slow-absence-check-in-waitfor": noSlowAbsenceCheckInWaitFor,
}

export { rules }
