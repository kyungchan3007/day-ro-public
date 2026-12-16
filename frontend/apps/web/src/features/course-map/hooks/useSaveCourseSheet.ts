"use client";

import { useState } from "react";

import { useActionHold } from "@/shared/lib/useActionHold";
import { courseMapStatic } from "@/shared/static/course-map";
import type { CourseSaveDraft } from "../model/save-course";
import { getCourseSaveErrorMessage } from "../model/save-course-error";

/**
 * 시트 안 안내 문구(검증 · 실패). 성공은 토스트가 맡아 시트에는 오류만 남는다(issue #179).
 * 코스명 검증 오류는 문구 비교 대신 `field` 로 표시한다(issue #229).
 */
export interface SaveCourseSheetStatus {
  message: string;
  field?: "name";
}

export interface UseSaveCourseSheetValue {
  name: string;
  description: string;
  saving: boolean;
  status: SaveCourseSheetStatus | null;
  nameError: string | null;
  setName: (value: string) => void;
  setDescription: (value: string) => void;
  submit: () => Promise<"success" | "validation_error" | "error">;
}

/**
 * 코스 저장 sheet 의 입력/제출 상태 훅.
 * draft 수집, 필수값 검증, 제출 중 상태, 결과 메시지 정책을 UI 렌더링 밖으로 분리한다.
 * 저장 성공은 상위 화면 토스트로만 안내하고 시트 안에는 문구를 남기지 않는다(QA #4, issue #179).
 * 시트가 닫히면 안내 문구(검증 · 실패)를 지워, 다시 열었을 때 이전 문구가 남지 않게 한다(issue #192).
 */
export function useSaveCourseSheet(params: {
  open: boolean;
  onSubmit?: (input: CourseSaveDraft) => Promise<void> | void;
}): UseSaveCourseSheetValue {
  const { open, onSubmit } = params;
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // 저장 중 연타 막기(hold, 2026-12-16)
  const { held: saving, run } = useActionHold();
  const [status, setStatus] = useState<SaveCourseSheetStatus | null>(null);
  const [previousOpen, setPreviousOpen] = useState(open);

  // 다시 열릴 때 렌더 중 바로 지난 문구를 지운다(effect 없이 상태 조정, useAuthSession 과 같은 패턴).
  // 닫힐 때 지우면 시트가 내려가는 동안(닫힘 전환) 문구가 먼저 사라져 보인다.
  if (previousOpen !== open) {
    setPreviousOpen(open);
    if (open) {
      setStatus(null);
    }
  }

  const nameError = status?.field === "name" ? status.message : null;

  const submit = async () => {
    // 저장 중 다시 누르면 검증도 하지 않고 기존처럼 "error" 로 끝낸다(연타는 아래 run 이 한 번 더 막는다).
    if (saving) {
      return "error" as const;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setStatus({ message: courseMapStatic.saveSheet.nameRequired, field: "name" });
      return "validation_error" as const;
    }

    const result = await run(async () => {
      setStatus(null);
      await onSubmit?.({
        name: trimmedName,
        description: description.trim(),
      });
    });
    // 저장 중에 다시 누른 클릭은 아무것도 하지 않는다(기존과 같은 "error" 값).
    if (result.status === "skipped") {
      return "error" as const;
    }
    if (result.status === "failed") {
      setStatus({
        message: getCourseSaveErrorMessage(result.error),
      });
      return "error" as const;
    }
    // 성공 안내는 토스트가 맡는다. 시트를 다시 열었을 때 완료 문구가 남지 않게 비워 둔다.
    setStatus(null);
    return "success" as const;
  };

  return {
    name,
    description,
    saving,
    status,
    nameError,
    setName,
    setDescription,
    submit,
  };
}
