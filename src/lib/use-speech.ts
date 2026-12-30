/** Turns what someone says into text, with the speech service of their own phone or browser. */
import * as React from "react";
import { getLang } from "./i18n";

type Result = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const LOCALE = { EN: "en-US", FR: "fr-FR", ES: "es-ES" } as const;
const nothing = () => () => undefined;

function canListen() {
  const w = window as SpeechWindow;
  // An app on the iPhone home screen has the button but never hears anything.
  const onHomeScreen = (navigator as { standalone?: boolean }).standalone === true;
  return !onHomeScreen && Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition);
}

export function useSpeech(onText: (text: string) => void) {
  const supported = React.useSyncExternalStore(nothing, canListen, () => false);
  const [listening, setListening] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const running = React.useRef<Recognition | null>(null);
  React.useEffect(() => () => running.current?.abort(), []);

  const start = () => {
    const w = window as SpeechWindow;
    const Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Speech) return;
    const speech = new Speech();
    speech.lang = LOCALE[getLang()];
    speech.interimResults = true;
    speech.onresult = ({ results }) =>
      onText(
        Array.from(results, (result) => result[0].transcript)
          .join(" ")
          .trim(),
      );
    // Being quiet, or stopping it, is not a failure.
    speech.onerror = ({ error }) => setFailed(!["aborted", "no-speech"].includes(error));
    speech.onend = () => setListening(false);
    running.current = speech;
    setFailed(false);
    try {
      speech.start();
      setListening(true);
    } catch {
      setFailed(true);
    }
  };
  return { supported: supported && !failed, listening, start, stop: () => running.current?.stop() };
}
