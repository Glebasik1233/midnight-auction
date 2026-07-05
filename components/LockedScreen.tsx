"use client";

import { ArrowRight } from "lucide-react";
import { FormEvent, useState } from "react";

type LockedScreenProps = {
  countdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
  nextFullMoonAt: Date;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function LockedScreen({ countdown, nextFullMoonAt }: LockedScreenProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="lock-screen relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-20">
      <div className="lock-screen__bg pointer-events-none absolute inset-0" />
      <div className="lock-screen__grid pointer-events-none absolute inset-0" />
      <div className="lock-screen__vignette pointer-events-none absolute inset-0" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="moon-scene mb-12">
          <div className="moon-scene__aura moon-scene__aura--outer" />
          <div className="moon-scene__aura moon-scene__aura--mid" />
          <div className="moon-scene__aura moon-scene__aura--inner" />
          <div className="moon-scene__body">
            <span className="moon-scene__crater moon-scene__crater--1" />
            <span className="moon-scene__crater moon-scene__crater--2" />
            <span className="moon-scene__crater moon-scene__crater--3" />
            <span className="moon-scene__crater moon-scene__crater--4" />
            <span className="moon-scene__shine" />
          </div>
        </div>

        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.55em] text-white/35">
          Midnight Auction
        </p>

        <h1 className="mb-10 max-w-lg text-balance text-xl font-medium leading-snug tracking-tight text-white/90 sm:text-2xl">
          MIDNIGHT AUCTION. Доступ откроется в полнолуние
        </h1>

        <div className="countdown-block mb-4">
          <div className="countdown-block__digits font-mono">
            <span className="countdown-block__segment">{pad(countdown.days)}</span>
            <span className="countdown-block__colon">:</span>
            <span className="countdown-block__segment">{pad(countdown.hours)}</span>
            <span className="countdown-block__colon">:</span>
            <span className="countdown-block__segment">{pad(countdown.minutes)}</span>
            <span className="countdown-block__colon">:</span>
            <span className="countdown-block__segment countdown-block__segment--seconds">
              {pad(countdown.seconds)}
            </span>
          </div>
          <div className="countdown-block__labels font-mono">
            <span className="countdown-block__label">Дни</span>
            <span className="countdown-block__label-gap" aria-hidden />
            <span className="countdown-block__label">Часы</span>
            <span className="countdown-block__label-gap" aria-hidden />
            <span className="countdown-block__label">Минуты</span>
            <span className="countdown-block__label-gap" aria-hidden />
            <span className="countdown-block__label">Секунды</span>
          </div>
        </div>

        <p className="mb-14 font-mono text-xs tracking-wide text-white/30">
          {nextFullMoonAt.toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div className="w-full max-w-sm">
          {submitted ? (
            <div className="access-form__success">
              Ключ зарезервирован. Проверьте почту в день полнолуния.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="access-form">
              <div className="access-form__field">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="your@email.com"
                  required
                  className="access-form__input"
                />
              </div>
              <button type="submit" className="access-form__button group">
                <span>Получить ключ доступа</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
