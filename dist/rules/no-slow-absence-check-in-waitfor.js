"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const utils_1 = require("@typescript-eslint/utils");
const utils_2 = require("../utils");
const createRule = utils_1.ESLintUtils.RuleCreator(() => "https://github.com/observation/eslint-rules");
const falsyMatchers = ["toBeFalsy", "toBeNull", "toBeUndefined"];
const negatedTruthyMatchers = ["toBeTruthy", "toBeDefined"];
const queryPattern = /^(query|get)(All)?By/;
const getPropertyName = (node) => (0, utils_2.isIdentifier)(node.property) && !node.computed ? node.property.name : undefined;
/**
 * Name of the query in `queryByText(...)` or `screen.queryByText(...)`
 */
const getQueryName = (node) => {
    if (!(0, utils_2.isCallExpression)(node)) {
        return undefined;
    }
    const { callee } = node;
    const name = (0, utils_2.isIdentifier)(callee) ? callee.name : (0, utils_2.isMemberExpression)(callee) ? getPropertyName(callee) : undefined;
    return name !== undefined && queryPattern.test(name) ? name : undefined;
};
/**
 * Name of the query that a value comes from, either directly or via a variable that is only assigned once:
 * `const element = queryByText('x')`
 */
const getQueryNameOfValue = (context, node) => {
    if (!(0, utils_2.isIdentifier)(node)) {
        return getQueryName(node);
    }
    const variable = utils_1.ASTUtils.findVariable(context.sourceCode.getScope(node), node);
    if (!variable || variable.defs.length !== 1) {
        return undefined;
    }
    const [definition] = variable.defs;
    const isReassigned = variable.references.some((reference) => reference.isWrite() && reference.identifier !== definition.name);
    if (isReassigned || !(0, utils_2.isVariableDeclarator)(definition.node) || !definition.node.init) {
        return undefined;
    }
    return getQueryName(definition.node.init);
};
const isExpectCall = (node) => (0, utils_2.isCallExpression)(node) && (0, utils_2.isIdentifier)(node.callee) && node.callee.name === "expect" && node.arguments.length > 0;
/**
 * `expect(x).toBeFalsy()` or `expect(x).not.toBeTruthy()`: returns the `expect(x)` call
 */
const getAbsenceCheckExpectCall = (node) => {
    const { callee } = node;
    if (!(0, utils_2.isMemberExpression)(callee)) {
        return undefined;
    }
    const matcher = getPropertyName(callee);
    if (matcher === undefined) {
        return undefined;
    }
    if (falsyMatchers.includes(matcher) && isExpectCall(callee.object)) {
        return callee.object;
    }
    const { object } = callee;
    if (negatedTruthyMatchers.includes(matcher) &&
        (0, utils_2.isMemberExpression)(object) &&
        getPropertyName(object) === "not" &&
        isExpectCall(object.object)) {
        return object.object;
    }
    return undefined;
};
const isWaitForCall = (node) => (0, utils_2.isCallExpression)(node) && (0, utils_2.isIdentifier)(node.callee) && node.callee.name === "waitFor";
/**
 * Whether the node is inside the callback of `waitFor(callback)`
 */
const isInWaitForCallback = (node) => {
    let child = node;
    let current = node.parent;
    while (current) {
        if (isWaitForCall(current) && current.arguments[0] === child) {
            return true;
        }
        child = current;
        current = current.parent;
    }
    return false;
};
const checkCallExpression = (context, node) => {
    const expectCall = getAbsenceCheckExpectCall(node);
    if (!expectCall) {
        return;
    }
    const queryName = getQueryNameOfValue(context, expectCall.arguments[0]);
    if (queryName === undefined || !isInWaitForCallback(node)) {
        return;
    }
    // getBy* throws when the element is absent, and *AllBy* returns an array, so these can't be fixed by changing the matcher only
    const isFixable = queryName.startsWith("queryBy");
    context.report({
        node,
        messageId: "slowAbsenceCheck",
        fix: isFixable
            ? (fixer) => fixer.replaceTextRange([expectCall.range[1], node.range[1]], ".not.toBeOnTheScreen()")
            : null,
    });
};
const noSlowAbsenceCheckInWaitFor = createRule({
    create(context) {
        return {
            CallExpression: (node) => checkCallExpression(context, node),
        };
    },
    name: "no-slow-absence-check-in-waitfor",
    meta: {
        docs: {
            description: "Absence checks in waitFor should use .not.toBeOnTheScreen(), because a failing toBeFalsy() prints the whole element tree",
        },
        messages: {
            slowAbsenceCheck: "Use expect(queryBy...(...)).not.toBeOnTheScreen() in waitFor: a failing toBeFalsy(), toBeNull(), toBeUndefined(), not.toBeTruthy() or not.toBeDefined() prints the whole element tree (~1 s per retry).",
        },
        type: "problem",
        fixable: "code",
        schema: [],
    },
    defaultOptions: [],
});
exports.default = noSlowAbsenceCheckInWaitFor;
