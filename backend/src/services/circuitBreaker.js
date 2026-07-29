const logger = require('../utils/logger');

class CircuitBreaker {
  constructor(name, threshold = 5, cooldownMs = 30000) {
    this.name = name;
    this.threshold = threshold; // consecutive failures
    this.cooldownMs = cooldownMs;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF-OPEN
    this.failureCount = 0;
    this.lastStateChange = Date.now();
  }

  canRequest() {
    const now = Date.now();
    if (this.state === 'OPEN') {
      if (now - this.lastStateChange > this.cooldownMs) {
        this.transitionTo('HALF-OPEN');
        return true;
      }
      return false;
    }
    return true;
  }

  recordSuccess() {
    this.failureCount = 0;
    if (this.state === 'HALF-OPEN') {
      this.transitionTo('CLOSED');
    }
  }

  recordFailure() {
    this.failureCount++;
    if (this.state === 'CLOSED' && this.failureCount >= this.threshold) {
      this.transitionTo('OPEN');
    } else if (this.state === 'HALF-OPEN') {
      this.transitionTo('OPEN');
    }
  }

  transitionTo(newState) {
    logger.info(`Circuit Breaker for '${this.name}' transitioned from ${this.state} to ${newState}`, {
      breaker: this.name,
      from: this.state,
      to: newState
    });
    this.state = newState;
    this.lastStateChange = Date.now();
    if (newState === 'CLOSED') {
      this.failureCount = 0;
    }
  }
}

module.exports = CircuitBreaker;
