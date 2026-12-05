"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rules = void 0;
const no_eager_translations_1 = __importDefault(require("./rules/no-eager-translations"));
const no_function_without_logging_1 = __importDefault(require("./rules/no-function-without-logging"));
const no_missing_translations_1 = __importDefault(require("./rules/no-missing-translations"));
const no_slow_absence_check_in_waitfor_1 = __importDefault(require("./rules/no-slow-absence-check-in-waitfor"));
const rules = {
    "no-eager-translations": no_eager_translations_1.default,
    "no-function-without-logging": no_function_without_logging_1.default,
    'no-missing-translations': no_missing_translations_1.default,
    "no-slow-absence-check-in-waitfor": no_slow_absence_check_in_waitfor_1.default,
};
exports.rules = rules;
