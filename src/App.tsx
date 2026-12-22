/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  AmbientSoundType,
  AppStage,
  ConversationTurnRecord,
  CustomSpeakerNames,
  EchoResponse,
  InterpretationTone,
  LanguageCode,
  ServerHealth,
  UnheardEntry,
} from './types';
import { LANGUAGE_LIST, LANGUAGES_BY_CODE } from './data/languages';
import { getWriterById } from './data/archive';
import { ambientSound } from './utils/ambientSound';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Header } from './components/Header';
import { EntranceView } from './components/EntranceView';
import { LanguageSelectionView } from './components/LanguageSelectionView';
import { WritingSpaceView } from './components/WritingSpaceView';
import { ComposingInterlude } from './components/ComposingInterlude';
import { ListeningRoomView } from './components/ListeningRoomView';
import { VisualPoemView } from './components/VisualPoemView';
import { ArchiveView } from './components/ArchiveView';
import { UnheardArchiveView } from './components/UnheardArchiveView';
import { AboutThesisView } from './components/AboutThesisView';

export default function App() {
  // Stateless in-memory session only, personal writing is never automatically saved
  const [stage, setStage] = useState<AppStage>('entrance');
  const stageHistoryRef = useRef<AppStage[]>([]);
  const stageRef = useRef<AppStage>('entrance');
  const [uiLanguage, setUiLanguage] = useState<LanguageCode>('en');
  const [responseLanguage, setResponseLanguage] = useState<LanguageCode>('en');
  const [tone, setTone] = useState<InterpretationTone>('reflective');
  const [writing, setWriting] = useState<string>('');
  const [speakerNames, setSpeakerNames] = useState<CustomSpeakerNames>({
    reflective: '',
    companion: '',
  });
  const [ambientType, setAmbientType] = useState<AmbientSoundType>('off');
  const [ambienceVolume, setAmbienceVolume] = useState<number>(0.45);

  const [currentEcho, setCurrentEcho] = useState<EchoResponse | null>(null);
  const [history, setHistory] = useState<ConversationTurnRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [archiveWriterId, setArchiveWriterId] = useState<string | null>(null);
  const [pendingFocusWriterId, setPendingFocusWriterId] = useState<string | null>(null);
  const [serverHealth, setServerHealth] = useState<ServerHealth | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.ok === 'boolean') {
          setServerHealth(data);
        }
      })
      .catch(() => {});
  }, []);

  // Keep procedural ambient soundscape engine synced with visitor controls
  const handleChangeAmbientType = useCallback(
    (nextType: AmbientSoundType) => {
      setAmbientType(nextType);
      ambientSound.setSound(nextType, ambienceVolume);
    },
    [ambienceVolume]
  );

  const handleChangeAmbienceVolume = useCallback((nextVol: number) => {
    setAmbienceVolume(nextVol);
    ambientSound.setVolume(nextVol);
  }, []);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  const navigate = useCallback((next: AppStage) => {
    setErrorMessage(null);
    if (next !== 'archive') {
      setArchiveWriterId(null);
    }
    const current = stageRef.current;
    if (current !== next && current !== 'composing') {
      stageHistoryRef.current = [...stageHistoryRef.current.slice(-15), current];
    }
    setStage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setErrorMessage(null);
    const hist = stageHistoryRef.current;
    if (hist.length === 0) {
      setStage('entrance');
    } else {
      const target = hist[hist.length - 1];
      stageHistoryRef.current = hist.slice(0, -1);
      setStage(target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const generateEcho = useCallback(
    async (opts: {
      sourceText: string;
      targetLang: LanguageCode;
      targetTone: InterpretationTone;
      includeHistory?: boolean;
      focusWriter?: string | null;
      archiveInspiration?: string;
    }) => {
      const trimmed = opts.sourceText.trim();
      if (trimmed.length < 3) {
        setErrorMessage('Write a few words first so the two voices can listen thoughtfully.');
        setStage('write');
        return;
      }

      setErrorMessage(null);
      setStage('composing');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      const previousContext = opts.includeHistory
        ? history
            .slice(-3)
            .map(
              (h, i) =>
                `Turn ${i + 1} (${h.responseLanguage}): Visitor wrote "${h.writing.slice(0, 350)}". Response "${h.responseTitle}" explored: ${h.dialogueSummary.slice(0, 350)}`
            )
            .join('\n')
        : '';

      try {
        const res = await fetch('/api/reflect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            writing: trimmed,
            responseLanguage: opts.targetLang,
            tone: opts.targetTone,
            previousContext,
            focusWriterId: opts.focusWriter || undefined,
            reflectiveName: speakerNames.reflective.trim() || undefined,
            companionName: speakerNames.companion.trim() || undefined,
            archiveInspiration: opts.archiveInspiration || undefined,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setErrorMessage(
            data?.error || 'Could not compose a literary dialogue right now. Please try again.'
          );
          setStage(currentEcho ? 'listening' : 'write');
          return;
        }

        const newEcho = data as EchoResponse;
        setCurrentEcho(newEcho);
        setResponseLanguage(opts.targetLang);
        setTone(opts.targetTone);
        setHistory((prev) => [
          ...prev,
          {
            writing: trimmed,
            responseTitle: newEcho.title,
            responseLanguage: newEcho.responseLanguage,
            dialogueSummary: newEcho.dialogue.map((d) => `${d.speakerName}: ${d.text}`).join(' ').slice(0, 500),
          },
        ]);
        setStage('listening');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        setErrorMessage(
          'Unable to reach the Echoes Within server. Check your connection and try again.'
        );
        setStage(currentEcho ? 'listening' : 'write');
      }
    },
    [currentEcho, history, speakerNames]
  );

  const handleEraseSession = useCallback(() => {
    ambientSound.stop();
    setAmbientType('off');
    setWriting('');
    setCurrentEcho(null);
    setHistory([]);
    setErrorMessage(null);
    setPendingFocusWriterId(null);
    setArchiveWriterId(null);
    setStage('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleInspectWriter = useCallback((writerId: string) => {
    setArchiveWriterId(writerId);
    setStage('archive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleInspireStory = useCallback(
    (entry: UnheardEntry) => {
      const targetLang: LanguageCode =
        entry.language === 'mixed' ? responseLanguage : entry.language;
      const inspirationDesc = `Category: ${entry.category}, Shared by: ${entry.contributorName}${
        entry.regionContext ? `, Region/Era: ${entry.regionContext}` : ''
      }. Original text: "${entry.text}"${
        entry.meaningNote ? `. Note: ${entry.meaningNote}` : ''
      }`;
      setWriting(entry.text);
      generateEcho({
        sourceText: entry.text,
        targetLang,
        targetTone: 'poetic',
        includeHistory: false,
        archiveInspiration: inspirationDesc,
      });
    },
    [generateEcho, responseLanguage]
  );

  return (
    <div className="relative flex min-h-screen flex-col text-[#F5F0E6]">
      <AmbientBackdrop />

      <Header
        stage={stage}
        uiLanguage={uiLanguage}
        onNavigate={navigate}
      />

      <main className="relative z-10 flex-1">
        {stage !== 'entrance' && stage !== 'composing' && (() => {
          const uiMeta = LANGUAGES_BY_CODE[uiLanguage];
          const backLabel =
            uiLanguage === 'ur'
              ? 'واپس'
              : uiLanguage === 'pa'
              ? 'پِچھے'
              : uiLanguage === 'ps'
              ? 'بېرته'
              : 'Back';
          const isRtl = uiMeta.direction === 'rtl';
          return (
            <div className="mx-auto max-w-6xl px-6 pt-6">
              <div className={`flex ${isRtl ? 'justify-end' : 'justify-start'}`}>
                <button
                  type="button"
                  onClick={goBack}
                  className={`group inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-[#F5F0E6]/15 bg-[#0D1524]/60 px-4 py-1.5 text-xs text-[#C8C0B0] backdrop-blur-sm transition-colors duration-200 hover:border-[#C9A45C]/60 hover:text-[#DFBE7C] ${
                    isRtl ? `${uiMeta.fontClass} text-sm` : 'font-sans tracking-wide'
                  }`}
                >
                  {isRtl ? (
                    <>
                      <span>{backLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  ) : (
                    <>
                      <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                      <span>{backLabel}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })()}

        {stage === 'entrance' && (
          <EntranceView
            uiLanguage={uiLanguage}
            onSelectLanguageQuick={(code) => {
              setUiLanguage(code);
              setResponseLanguage(code);
            }}
            onBegin={() => navigate('language')}
            onHowToUse={() => navigate('about')}
          />
        )}

        {stage === 'language' && (
          <LanguageSelectionView
            uiLanguage={uiLanguage}
            responseLanguage={responseLanguage}
            onSelectUiLanguage={setUiLanguage}
            onSelectResponseLanguage={setResponseLanguage}
            onContinue={() => navigate('write')}
          />
        )}

        {stage === 'write' && (
          <WritingSpaceView
            uiLanguage={uiLanguage}
            responseLanguage={responseLanguage}
            tone={tone}
            writing={writing}
            speakerNames={speakerNames}
            errorMessage={errorMessage}
            onChangeWriting={setWriting}
            onChangeResponseLanguage={setResponseLanguage}
            onChangeTone={setTone}
            onChangeSpeakerNames={setSpeakerNames}
            onClearWriting={() => {
              setWriting('');
              setPendingFocusWriterId(null);
            }}
            onOpenVisualPoem={() => navigate('poem')}
            focusWriterName={pendingFocusWriterId ? getWriterById(pendingFocusWriterId)?.name ?? null : null}
            onSubmit={() =>
              generateEcho({
                sourceText: writing,
                targetLang: responseLanguage,
                targetTone: tone,
                includeHistory: false,
                focusWriter: pendingFocusWriterId,
              })
            }
          />
        )}

        {stage === 'composing' && (
          <ComposingInterlude
            uiLanguage={uiLanguage}
            responseLanguage={responseLanguage}
          />
        )}

        {stage === 'listening' && currentEcho && (
          <ListeningRoomView
            uiLanguage={uiLanguage}
            echo={currentEcho}
            speakerNames={speakerNames}
            ambientType={ambientType}
            ambienceVolume={ambienceVolume}
            onChangeAmbientType={handleChangeAmbientType}
            onChangeAmbienceVolume={handleChangeAmbienceVolume}
            onOpenVisualPoem={() => {
              if (!writing.trim() && currentEcho.sourceWriting) {
                setWriting(currentEcho.sourceWriting);
              }
              navigate('poem');
            }}
            onSwitchResponseLanguage={(nextLang) =>
              generateEcho({
                sourceText: currentEcho.sourceWriting,
                targetLang: nextLang,
                targetTone: tone,
                includeHistory: false,
                focusWriter: pendingFocusWriterId,
              })
            }
            onSwitchTone={(nextTone) =>
              generateEcho({
                sourceText: currentEcho.sourceWriting,
                targetLang: currentEcho.responseLanguage,
                targetTone: nextTone,
                includeHistory: false,
                focusWriter: pendingFocusWriterId,
              })
            }
            onContinueDialogue={(followUpText) => {
              setWriting(followUpText);
              generateEcho({
                sourceText: followUpText,
                targetLang: currentEcho.responseLanguage,
                targetTone: tone,
                includeHistory: true,
                focusWriter: pendingFocusWriterId,
              });
            }}
            onInspectWriter={handleInspectWriter}
            onEditWriting={() => {
              setWriting(currentEcho.sourceWriting);
              navigate('write');
            }}
            onEraseSession={handleEraseSession}
            errorMessage={errorMessage}
          />
        )}

        {stage === 'poem' && (
          <VisualPoemView
            initialWriting={writing || currentEcho?.sourceWriting || ''}
            uiLanguage={uiLanguage}
            responseLanguage={responseLanguage}
            ambientType={ambientType}
            ambienceVolume={ambienceVolume}
            onChangeAmbientType={handleChangeAmbientType}
            onChangeAmbienceVolume={handleChangeAmbienceVolume}
          />
        )}

        {stage === 'archive' && (
          <ArchiveView
            uiLanguage={uiLanguage}
            initialWriterId={archiveWriterId}
            ambientType={ambientType}
            ambienceVolume={ambienceVolume}
            onChangeAmbientType={handleChangeAmbientType}
            onChangeAmbienceVolume={handleChangeAmbienceVolume}
          />
        )}

        {stage === 'unheard' && (
          <UnheardArchiveView onInspireStory={handleInspireStory} />
        )}

        {stage === 'about' && (
          <AboutThesisView
            serverHealth={serverHealth}
            onEraseSession={handleEraseSession}
          />
        )}
      </main>

      {/* Quiet literary footer on interior stages */}
      {stage !== 'entrance' && (
        <footer className="relative z-10 mt-16 border-t border-[#F5F0E6]/10 bg-[#0B1220]/75 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-7 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-[#9D9688]">
              <span>Echoes Within</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#DFBE7C]">Created by Anum Gul</span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {LANGUAGE_LIST.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setUiLanguage(lang.code)}
                  className={`cursor-pointer text-xs transition-colors ${
                    lang.code === 'en' ? 'font-sans' : `${lang.fontClass} text-sm`
                  } ${
                    uiLanguage === lang.code
                      ? 'text-[#DFBE7C]'
                      : 'text-[#9D9688] hover:text-[#F5F0E6]'
                  }`}
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
