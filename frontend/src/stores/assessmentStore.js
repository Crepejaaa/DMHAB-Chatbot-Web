import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAssessmentStore = defineStore('assessment', () => {
  const loaded = ref(false)
  const result = ref({
    source: 'DASS21', // 'DASS21' | 'PHQA'
    level: 'NORMAL', // NORMAL, MODERATE, SEVERE
    answers: {},
    // DASS-21: รายงานผลแยกรายด้าน ไม่รวมเป็นคะแนนรวม
    // severity: 0=ปกติ 1=เล็กน้อย 2=ปานกลาง 3=รุนแรง 4=รุนแรงมาก
    dimensions: {
      depression: { score: 0, severity: 0 },
      anxiety: { score: 0, severity: 0 },
      stress: { score: 0, severity: 0 },
    },
    // PHQ-A: ผลคัดกรองเพิ่มเติมเมื่อพบความเสี่ยงภาวะซึมเศร้า
    phqa: {
      score: 0,
      severity: 0, // 0=ไม่มี 1=เล็กน้อย 2=ปานกลาง 3=มาก 4=รุนแรง
      suicideRisk: false,
      answers: {},
      extraAnswers: {},
    },
  })

  const setFullResult = (data) => {
    Object.assign(result.value, data)
    loaded.value = true
  }

  return { loaded, result, setFullResult }
})
