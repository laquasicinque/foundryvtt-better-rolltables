/**
 * Returns the maximum possible roll value for a given Roll instance.
 */
export function getMaxRoll(rollOrFormula: Roll | string) {
    const roll = rollOrFormula instanceof Roll ? rollOrFormula : Roll.create(rollOrFormula);
    return roll.clone().evaluateSync({ maximize: true }).total;
}

/**
 * Returns the minimum possible roll value for a given Roll instance.
 */
export function getMinRoll(rollOrFormula: Roll | string) {
    const roll = rollOrFormula instanceof Roll ? rollOrFormula : Roll.create(rollOrFormula);
    return roll.clone().evaluateSync({ minimize: true }).total;
}
