/* DỮ LIỆU MẪU – giả định để chạy thử, KHÔNG phải PQR thật của PHATECO */
(function (root) {
  const bm = (spec, pno, gno) => ({ spec, pno, gno });
  const pqrs = [
    { id: 'pqr-s1', sample: true, pqrNo: 'PQR-MAU-001', rev: 0, std: 'ASME IX', date: '2026-01-10', status: 'issued', jointType: 'Giáp mối vát V', form: 'Tấm',
      bm1: bm('SA-516 Gr.70', '1', '2'), bm2: bm('SA-516 Gr.70', '1', '2'), T: 12, position: '1G', uphill: false,
      processes: [{ code: 'SMAW', t: 12, fno: '4', ano: '1', sfa: '5.1', aws: 'E7018', dia: '3.2; 4.0', gas: '', current: 'DC', polarity: 'EP', amps: '90-160', volts: '20-26', speed: '80-150', heatInput: 1.6 }],
      preheat: 10, interpass: 250, pwht: 'NONE', impact: false,
      tests: 'Kéo 2 mẫu: đạt; Uốn ngang 4 mẫu: đạt (DỮ LIỆU MẪU)' },
    { id: 'pqr-s2', sample: true, pqrNo: 'PQR-MAU-002', rev: 0, std: 'ASME IX', date: '2026-02-15', status: 'issued', jointType: 'Giáp mối vát V', form: 'Ống',
      bm1: bm('SA-106 Gr.B', '1', '1'), bm2: bm('SA-106 Gr.B', '1', '1'), T: 25, position: '6G', uphill: true,
      processes: [
        { code: 'GTAW', t: 4, fno: '6', ano: '1', sfa: '5.18', aws: 'ER70S-6', dia: '2.4', gas: 'Ar 99.99%', current: 'DC', polarity: 'EN', amps: '90-130', volts: '10-14', speed: '50-90', heatInput: 1.2 },
        { code: 'SMAW', t: 21, fno: '4', ano: '1', sfa: '5.1', aws: 'E7018-1', dia: '3.2; 4.0', gas: '', current: 'DC', polarity: 'EP', amps: '100-170', volts: '21-27', speed: '80-160', heatInput: 2.0 }],
      preheat: 50, interpass: 250, pwht: 'NONE', impact: true, impactTemp: -29,
      tests: 'Kéo, uốn, va đập -29 °C: đạt (DỮ LIỆU MẪU)' },
    { id: 'pqr-s3', sample: true, pqrNo: 'PQR-MAU-003', rev: 0, std: 'ASME IX', date: '2026-03-02', status: 'issued', jointType: 'Giáp mối vát V', form: 'Tấm',
      bm1: bm('SS400 / A36', '1', '1'), bm2: bm('SS400 / A36', '1', '1'), T: 20, position: '3G', uphill: true,
      processes: [{ code: 'FCAW', t: 20, fno: '6', ano: '1', sfa: '5.20', aws: 'E71T-1C', dia: '1.2', gas: 'CO2 100%', current: 'DC', polarity: 'EP', amps: '180-260', volts: '24-30', speed: '150-300', heatInput: 1.5 }],
      preheat: 10, interpass: 250, pwht: 'NONE', impact: false, tests: 'Kéo, uốn: đạt (DỮ LIỆU MẪU)' },
    { id: 'pqr-s4', sample: true, pqrNo: 'PQR-MAU-004', rev: 0, std: 'ASME IX', date: '2026-04-20', status: 'issued', jointType: 'Giáp mối vát V', form: 'Ống',
      bm1: bm('SA-312 TP304', '8', '1'), bm2: bm('SA-312 TP304', '8', '1'), T: 6, position: '6G', uphill: true,
      processes: [{ code: 'GTAW', t: 6, fno: '6', ano: '8', sfa: '5.9', aws: 'ER308L', dia: '2.0; 2.4', gas: 'Ar 99.99%', current: 'DC', polarity: 'EN', amps: '70-120', volts: '9-13', speed: '40-80', heatInput: 0.9 }],
      preheat: 10, interpass: 150, pwht: 'NONE', impact: false, tests: 'Kéo, uốn: đạt (DỮ LIỆU MẪU)' },
    { id: 'pqr-s5', sample: true, pqrNo: 'PQR-MAU-005', rev: 0, std: 'ASME IX', date: '2026-05-08', status: 'issued', jointType: 'Giáp mối vát X', form: 'Tấm',
      bm1: bm('SA-516 Gr.70', '1', '2'), bm2: bm('SA-516 Gr.70', '1', '2'), T: 40, position: '1G', uphill: false,
      processes: [{ code: 'SAW', t: 40, fno: '6', ano: '1', sfa: '5.17', aws: 'F7A2-EM12K', dia: '4.0', gas: '', current: 'DC', polarity: 'EP', amps: '500-650', volts: '30-34', speed: '400-550', heatInput: 3.0 }],
      preheat: 100, interpass: 250, pwht: 'BELOW', impact: false, tests: 'Kéo, uốn: đạt (DỮ LIỆU MẪU)' },
    { id: 'pqr-s6', sample: true, pqrNo: 'PQR-MAU-006', rev: 0, std: 'IACS UR W28', society: 'DNV', grade: 'EH36', date: '2026-06-02', status: 'issued', jointType: 'Giáp mối vát V, tấm lót gốm', form: 'Tấm',
      bm1: bm('EH36', '', ''), bm2: bm('EH36', '', ''), T: 20, singleRun: false, position: '3G', uphill: true,
      processes: [{ code: 'FCAW', t: 20, fno: '6', ano: '1', sfa: '5.20', aws: 'E71T-1C (cấp phê duyệt 3YH10 – MẪU)', dia: '1.2', gas: 'CO2 100%', current: 'DC', polarity: 'EP', amps: '160-220', volts: '24-28', speed: '80-160', heatInput: 1.8 }],
      preheat: 15, interpass: 200, pwht: 'NONE', impact: true, tests: 'Kéo 2, uốn cạnh 4, Charpy -20 °C, macro, HV10: đạt (DỮ LIỆU MẪU)' },
    { id: 'pqr-s7', sample: true, pqrNo: 'PQR-MAU-007', rev: 0, std: 'API 1104', grade: 'API 5L X52', date: '2026-06-20', status: 'issued', jointType: 'Giáp mối ống vát V', form: 'Ống', od: 323.9,
      bm1: bm('API 5L X52', '', ''), bm2: bm('API 5L X52', '', ''), T: 9.5, position: '5G', uphill: false,
      processes: [{ code: 'SMAW', t: 9.5, fno: '3', ano: '1', sfa: '5.5', aws: 'E6010 / E8010-P1', dia: '3.2; 4.0', gas: '', current: 'DC', polarity: 'EP', amps: '80-160', volts: '22-30', speed: '150-300', heatInput: 1.0 }],
      preheat: 50, interpass: 250, pwht: 'NONE', impact: false, tests: 'Kéo 2, uốn gốc/mặt, nick-break: đạt (DỮ LIỆU MẪU)' }
  ];
  const reqs = [
    { id: 'req-s1', sample: true, name: 'Dự án mẫu – Bồn chứa nước 50 m³', customer: 'Khách hàng mẫu', std: 'ASME IX', spec: '',
      bm1: bm('SA-516 Gr.70', '1', '2'), bm2: bm('SA-516 Gr.70', '1', '2'), T: 16, form: 'Tấm', jointType: 'Giáp mối vát V', position: '1G, 2G, 3G',
      processes: [{ code: 'SMAW', t: '', fno: '4', ano: '1', gas: '' }], preheat: 10, interpass: 250, pwht: 'NONE', impact: false, uphill: false, note: '' },
    { id: 'req-s2', sample: true, name: 'Dự án mẫu – Đóng mới tàu hàng (đăng kiểm DNV)', customer: 'Nhà máy đóng tàu mẫu', std: 'IACS UR W28', society: 'DNV', grade: 'AH36', spec: '',
      bm1: bm('AH36', '', ''), bm2: bm('AH36', '', ''), T: 16, form: 'Tấm', jointType: 'Giáp mối vát V, tấm lót gốm', position: '3G',
      processes: [{ code: 'FCAW', t: '', fno: '6', ano: '1', aws: 'E71T-1C (cấp phê duyệt 3YH10 – MẪU)', gas: 'CO2 100%', heatInput: 1.7 }], preheat: 15, interpass: 200, pwht: 'NONE', impact: true, uphill: true, note: 'Dữ liệu mẫu' }
  ];
  const joints = [
    { id: 'J1', desc: 'Ca đối chiếu SoloWeld 136', type: 'V', t: 20, b: 2, c: 2, alpha: 60, reinf: 26.8, length: 1, qty: 1, material: 'Thép C-Mn', process: 'FCAW', consumable: 'E71T-1C Ø1.4', pack: 15 },
    { id: 'J2', desc: 'Mối thân bồn', type: 'V', t: 16, b: 2, c: 2, alpha: 60, reinf: 20, length: 12, qty: 2, material: 'Thép C-Mn', process: 'SMAW', consumable: 'E7018 Ø3.2/4.0', pack: 5 },
    { id: 'J3', desc: 'Mối góc gân', type: 'FW', z: 6, reinf: 0, length: 3, qty: 8, material: 'Thép C-Mn', process: 'SMAW', consumable: 'E7018 Ø3.2/4.0', pack: 5 },
    { id: 'J4', desc: 'Mối ống DN100', type: 'V', t: 6, b: 2, c: 1.5, alpha: 60, reinf: 6, od: 114.3, qty: 10, material: 'Thép C-Mn', process: 'GTAW', consumable: 'ER70S-6 Ø2.4', pack: 5 }
  ];
  const api = { pqrs, reqs, joints };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KSSample = api;
})(typeof window !== 'undefined' ? window : globalThis);
