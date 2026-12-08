"use strict";

/**
 * Open/closed status for Warung Dapur21, computed in WIB (Asia/Jakarta).
 * Opening hours: 07:00 – 17:00 WIB, every day.
 */

const TIME_ZONE = "Asia/Jakarta";
const OPEN_HOUR = 7;
const CLOSE_HOUR = 17;

const TEXT_OPEN = "Buka Sekarang · 07:00–17:00 WIB";
const TEXT_CLOSED = "Tutup · Buka 07:00 WIB";

/**
 * Current hour (0-23) in Jakarta. Falls back to the local hour when
 * Intl time-zone data is unavailable.
 * @param {Date} [date]
 * @returns {number}
 */
function getJakartaHour(date = new Date()) {
  try {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      hour12: false,
    }).format(date);
    const hour = parseInt(formatted, 10);
    if (Number.isFinite(hour)) return hour % 24;
  } catch (_err) {
    /* fall through */
  }
  return date.getHours();
}

/**
 * @param {Date} [date]
 * @returns {{isOpen: boolean, hour: number, timeZone: string, openHour: number, closeHour: number, text: string, cssClass: string}}
 */
function getOpenStatus(date = new Date()) {
  const hour = getJakartaHour(date);
  const isOpen = hour >= OPEN_HOUR && hour < CLOSE_HOUR;
  return {
    isOpen,
    hour,
    timeZone: TIME_ZONE,
    openHour: OPEN_HOUR,
    closeHour: CLOSE_HOUR,
    text: isOpen ? TEXT_OPEN : TEXT_CLOSED,
    cssClass: isOpen ? "" : " is-closed",
  };
}

module.exports = { getOpenStatus, getJakartaHour, TIME_ZONE, OPEN_HOUR, CLOSE_HOUR, TEXT_OPEN, TEXT_CLOSED };
