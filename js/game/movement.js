/**
 * Character kinematics: smooth acceleration / deceleration toward the input
 * intent, and tap-to-walk arrival. Pure logic — no DOM.
 */
import { approach } from "../utils/animation.js";

export function createMovement({ maxSpeed, runSpeed = maxSpeed, acceleration, runAcceleration = acceleration, deceleration, tapArriveDistance }) {
  const body = { x: 0, velocity: 0, facing: 1, moving: false };

  /**
   * Advance one step. Returns true when a tap-to-walk target was reached.
   * @param {{direction:number, targetX:number|null}} intent
   */
  function step(intent, dt) {
    let direction = intent.direction;
    let arrived = false;

    if (direction === 0 && intent.targetX !== null) {
      const distance = intent.targetX - body.x;
      // Distance needed to brake from the current speed.
      const brakingDistance = (body.velocity * body.velocity) / (2 * deceleration);
      if (Math.abs(distance) <= tapArriveDistance) {
        arrived = true;
      } else if (Math.abs(distance) > brakingDistance || Math.sign(distance) !== Math.sign(body.velocity)) {
        direction = Math.sign(distance);
      }
    }

    const running = Boolean(intent.run);
    const targetVelocity = direction * (running ? runSpeed : maxSpeed);
    const accelerating = direction !== 0 && Math.sign(targetVelocity) === Math.sign(body.velocity || targetVelocity) && Math.abs(targetVelocity) >= Math.abs(body.velocity);
    const rate = accelerating ? (running ? runAcceleration : acceleration) : deceleration;
    body.velocity = approach(body.velocity, targetVelocity, rate * dt);
    body.x += body.velocity * dt;

    if (direction !== 0) body.facing = Math.sign(direction);
    body.moving = Math.abs(body.velocity) > 12;
    return arrived;
  }

  return { body, step };
}
