import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Choice } from "@dayro/ui";

import { Icon3d } from "../../icon3d";
import {
  FillText,
  LineReveal,
  LineRevealText,
  motionClass,
  motionOrder,
  Reveal,
  RollingNumber,
  SelectStamp,
} from "../../motion";

/** 2026-12 디자인 개편 모션 조각. 동작 줄이기 설정이면 모두 끝 상태로 보인다. */
const meta = {
  component: Reveal,
  tags: ["ai-generated"],
  parameters: { layout: "padded" },
  args: { children: null },
} satisfies Meta<typeof Reveal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 젖힘 등장: 카드가 하나씩 아래에서 펴진다. */
export const TiltIn: Story = {
  render: () => (
    <Reveal as="ul" className="flex flex-col gap-3">
      {["데이트", "소개팅", "친구와 놀기", "기념일"].map((label) => (
        <li key={label} className="rounded-card border border-border bg-surface p-4 text-body">
          {label}
        </li>
      ))}
    </Reveal>
  ),
};

/** 제목 줄 가림 → 강조 단어 보라 채움 → 부제 6px 옅게(140ms 늦게). */
export const Heading: Story = {
  render: () => (
    <div>
      <h1 className="text-display font-bold text-text-strong">
        <LineReveal>
          지금 <FillText>딱 맞는</FillText> 코스
        </LineReveal>
      </h1>
      <p className={`mt-2 text-body text-text-muted ${motionClass.softIn}`} style={motionOrder(2)}>
        시간 · 장소 · 목적만 알려 주세요
      </p>
    </div>
  ),
};

/** 시작 화면 등장(#528): 여러 줄 제목 줄마다 → 부제 → 그림 떠오름 → 버튼, 70ms 간격. */
export const EnterInOrder: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col items-center gap-3 text-center">
      <h1 className="text-title-lg font-extrabold text-text-strong">
        <LineRevealText text={"우리에게 맞는\n데이트 코스를 한 번에"} />
      </h1>
      <p className={`text-control text-text-muted ${motionClass.softIn}`} style={motionOrder(3)}>
        시간, 지역, 목적만 입력하면
      </p>
      <span className={motionClass.floatIn} style={motionOrder(5)}>
        <Icon3d name="map-pin" size={64} />
      </span>
      <button
        type="button"
        className={`w-full rounded-card bg-primary p-3 text-on-primary ${motionClass.softIn}`}
        style={motionOrder(7)}
      >
        계속하기
      </button>
    </div>
  ),
};

/** 약관 체크 도장(#528): 체크하는 순간 표시가 0 → 1.18 → 1 로 찍힌다. */
export const ChoiceStamp: Story = {
  render: () => (
    <Choice className={`min-h-11 gap-2.5 ${motionClass.choiceStamp}`}>
      <span className="text-control font-medium text-text-strong">[필수] 이용약관</span>
    </Choice>
  ),
};

/** 숫자 카운트업(처음) · 굴림(바뀔 때). */
export const CountUp: Story = {
  render: () => (
    <p className="text-headline font-bold text-text-strong">
      저장한 코스 <RollingNumber value={5} suffix="개" />
    </p>
  ),
};

/** 고르기: 눌림 → 도장 → 아이콘 뜀. */
export const Select: Story = {
  render: () => (
    <button
      type="button"
      aria-pressed="true"
      className={`${motionClass.pressable} flex items-center gap-3 rounded-card border border-primary bg-surface p-4`}
    >
      <Icon3d name="heart" size={32} className={motionClass.hop} />
      <span className="text-body">데이트</span>
      <SelectStamp checked />
    </button>
  ),
};
