import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAssessmentStore = defineStore('assessment', () => {
  const result = ref({
    level: 'NORMAL', // NORMAL, MODERATE, SEVERE (ใช้ตัดสินแนวทางหลังทำแบบประเมินเท่านั้น)
    answers: {},
    // DASS-21: รายงานผลแยกรายด้าน ไม่รวมเป็นคะแนนรวม
    // severity: 0=ปกติ 1=เล็กน้อย 2=ปานกลาง 3=รุนแรง 4=รุนแรงมาก
    dimensions: {
      depression: { score: 0, severity: 0 },
      anxiety: { score: 0, severity: 0 },
      stress: { score: 0, severity: 0 },
    },
  })

  const setFullResult = (data) => {
    Object.assign(result.value, data)
  }

  return { result, setFullResult }
})
