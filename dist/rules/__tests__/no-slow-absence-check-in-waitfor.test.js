"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rule_tester_1 = require("@typescript-eslint/rule-tester");
const no_slow_absence_check_in_waitfor_1 = __importDefault(require("../no-slow-absence-check-in-waitfor"));
const ruleTester = new rule_tester_1.RuleTester();
ruleTester.run("no-slow-absence-check-in-waitfor", no_slow_absence_check_in_waitfor_1.default, {
    valid: [
        {
            name: "not.toBeOnTheScreen()",
            code: "await waitFor(() => expect(queryByText('x')).not.toBeOnTheScreen())",
        },
        {
            name: "Presence check",
            code: "await waitFor(() => expect(queryByText('x')).toBeTruthy())",
        },
        {
            name: "Presence check with toBeDefined()",
            code: "await waitFor(() => expect(getByText('x')).toBeDefined())",
        },
        {
            name: "Negated falsy matcher",
            code: "await waitFor(() => expect(queryByText('x')).not.toBeNull())",
        },
        {
            name: "Absence check outside waitFor",
            code: "expect(queryByText('x')).toBeFalsy()",
        },
        {
            name: "Absence check outside the waitFor callback",
            code: "await waitFor(() => expect(queryByText('y')).toBeTruthy(), { onTimeout: () => expect(queryByText('x')).toBeFalsy() })",
        },
        {
            name: "Store field",
            code: "await waitFor(() => expect(store.isLoading).toBeFalsy())",
        },
        {
            name: "Other function call",
            code: "await waitFor(() => expect(getStatus()).toBeNull())",
        },
        {
            name: "Variable that is not a query",
            code: "const status = getStatus(); await waitFor(() => expect(status).toBeFalsy())",
        },
        {
            name: "Variable that is reassigned",
            code: "let element = queryByText('x'); element = getStatus(); await waitFor(() => expect(element).toBeFalsy())",
        },
        {
            name: "Other matcher",
            code: "await waitFor(() => expect(queryAllByText('x')).toHaveLength(0))",
        },
    ],
    invalid: [
        {
            name: "toBeFalsy()",
            code: "await waitFor(() => expect(queryByText('x')).toBeFalsy())",
            output: "await waitFor(() => expect(queryByText('x')).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "toBeNull()",
            code: "await waitFor(() => expect(queryByTestId('x')).toBeNull())",
            output: "await waitFor(() => expect(queryByTestId('x')).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "toBeUndefined()",
            code: "await waitFor(() => expect(queryByText('x')).toBeUndefined())",
            output: "await waitFor(() => expect(queryByText('x')).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "not.toBeTruthy()",
            code: "await waitFor(() => expect(queryByText('x')).not.toBeTruthy())",
            output: "await waitFor(() => expect(queryByText('x')).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "not.toBeDefined()",
            code: "await waitFor(() => expect(queryByText('x')).not.toBeDefined())",
            output: "await waitFor(() => expect(queryByText('x')).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "screen query",
            code: "await waitFor(() => expect(screen.queryByText('x')).toBeFalsy())",
            output: "await waitFor(() => expect(screen.queryByText('x')).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "Block body",
            code: "await waitFor(() => { expect(queryByText('x')).toBeFalsy(); expect(queryByText('y')).toBeTruthy() })",
            output: "await waitFor(() => { expect(queryByText('x')).not.toBeOnTheScreen(); expect(queryByText('y')).toBeTruthy() })",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "Function expression with options",
            code: "await waitFor(function () { expect(queryByText('x')).toBeNull() }, { timeout: 2000 })",
            output: "await waitFor(function () { expect(queryByText('x')).not.toBeOnTheScreen() }, { timeout: 2000 })",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "Query stored in a variable in the callback",
            code: "await waitFor(() => { const element = screen.queryByText('x'); expect(element).toBeFalsy() })",
            output: "await waitFor(() => { const element = screen.queryByText('x'); expect(element).not.toBeOnTheScreen() })",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "Query stored in a variable before waitFor",
            code: "const element = queryByText('x'); await waitFor(() => expect(element).toBeNull())",
            output: "const element = queryByText('x'); await waitFor(() => expect(element).not.toBeOnTheScreen())",
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "getBy query is reported without a fix",
            code: "await waitFor(() => expect(getByText('x')).toBeFalsy())",
            output: null,
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "queryAllBy query is reported without a fix",
            code: "await waitFor(() => expect(queryAllByText('x')).toBeFalsy())",
            output: null,
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
        {
            name: "getAllBy query is reported without a fix",
            code: "await waitFor(() => expect(screen.getAllByText('x')).not.toBeTruthy())",
            output: null,
            errors: [{ messageId: "slowAbsenceCheck" }],
        },
    ],
});
