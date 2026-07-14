/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  jina: string;
  nchi: string;
  dau: number; // in TZS
  kiwango: 'Anayeanza' | 'Kati' | 'Mtaalamu';
  picha: string;
  online: boolean;
  wasifu: string;
  malengo: string;
}

export interface Teacher {
  id: string;
  jina: string;
  uzoefu: string;
  sifa: string;
  rating: number;
  bei: number; // TZS per hour
  picha: string;
}

export interface Lesson {
  id: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  tarehe: string; // YYYY-MM-DD
  muda: string; // HH:MM
  dau: number;
  maelezo?: string;
  status: 'Inasubiri' | 'Imethibitishwa' | 'Imeghairiwa';
}

export interface Message {
  id: string;
  studentId: string;
  sender: 'mwalimu' | 'mwanafunzi';
  content: string;
  timestamp: string;
}
