import type { StoredConnection } from '../types/connection.types';

/**
 * Standardwerte, solange nichts gespeichert wurde.
 *
 * Die Serveradresse ist mit der Herkunft der Web-App vorbelegt, wenn diese per
 * `http:` oder `https:` ausgeliefert wird: Der Browser erlaubt ohnehin nur den
 * Server derselben Herkunft, und dort liegt die Web-App meist. Unter `file:`
 * (Desktop-App) gibt es keine brauchbare Herkunft; dann bleibt nur das Schema
 * vorgegeben.
 */
export function defaultConnection(): StoredConnection {
  const isServed =
    typeof location !== 'undefined' && (location.protocol === 'https:' || location.protocol === 'http:');
  return {
    baseUrl: isServed ? location.origin : 'https://',
    schema: '',
    username: '',
    password: null,
    rememberPassword: false,
    targetSize: 500,
    trustSelfSigned: false,
    einwilligungsart: 'auto',
  };
}
