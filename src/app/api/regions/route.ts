import { getDistricts, getProvinces, getRegencies } from 'idn-area-data';

let provincesCache: ReturnType<typeof getProvinces> | undefined;
let regenciesCache: ReturnType<typeof getRegencies<true>> | undefined;
let districtsCache: ReturnType<typeof getDistricts<true>> | undefined;

function getCachedProvinces() {
  provincesCache ??= getProvinces();
  return provincesCache;
}

function getCachedRegencies() {
  regenciesCache ??= getRegencies({ transform: true });
  return regenciesCache;
}

function getCachedDistricts() {
  districtsCache ??= getDistricts({ transform: true });
  return districtsCache;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const level = searchParams.get('level');
  const parentCode = searchParams.get('parentCode');
  const query = searchParams.get('q')?.trim().toLocaleLowerCase('id');

  if (level === 'provinces') {
    return Response.json({ data: await getCachedProvinces() });
  }
  if (level === 'regencies' && parentCode && /^\d{2}$/.test(parentCode)) {
    const items = await getCachedRegencies();
    return Response.json({ data: items.filter((item) => item.provinceCode === parentCode) });
  }
  if (level === 'districts' && parentCode && /^\d{2}\.\d{2}$/.test(parentCode)) {
    const items = await getCachedDistricts();
    return Response.json({ data: items.filter((item) => item.regencyCode === parentCode) });
  }
  if (level === 'search' && query && query.length >= 2) {
    const [provinces, regencies, districts] = await Promise.all([
      getCachedProvinces(), getCachedRegencies(), getCachedDistricts(),
    ]);
    const provinceByCode = new Map(provinces.map((item) => [item.code, item]));
    const regencyByCode = new Map(regencies.map((item) => [item.code, item]));
    const starts = (name: string) => name.toLocaleLowerCase('id').startsWith(query);
    const includes = (name: string) => name.toLocaleLowerCase('id').includes(query);
    const matches = [
      ...regencies.filter((item) => includes(item.name) || includes(provinceByCode.get(item.provinceCode)?.name ?? '')).map((item) => {
        const province = provinceByCode.get(item.provinceCode);
        return {
          kind: 'Kabupaten/Kota', provinceCode: item.provinceCode, province: province?.name ?? '',
          regencyCode: item.code, regency: item.name, districtCode: '', district: '',
        };
      }),
      ...districts.filter((item) => includes(item.name) || includes(regencyByCode.get(item.regencyCode)?.name ?? '') || includes(provinceByCode.get(regencyByCode.get(item.regencyCode)?.provinceCode ?? '')?.name ?? '')).map((item) => {
        const regency = regencyByCode.get(item.regencyCode);
        const province = regency ? provinceByCode.get(regency.provinceCode) : undefined;
        return {
          kind: 'Kecamatan', provinceCode: regency?.provinceCode ?? '', province: province?.name ?? '',
          regencyCode: item.regencyCode, regency: regency?.name ?? '', districtCode: item.code, district: item.name,
        };
      }),
    ].sort((first, second) => {
      const firstName = first.district || first.regency || first.province;
      const secondName = second.district || second.regency || second.province;
      return Number(!starts(firstName)) - Number(!starts(secondName)) || firstName.localeCompare(secondName);
    }).slice(0, 40);
    return Response.json({ data: matches });
  }

  return Response.json({ error: 'Parameter wilayah tidak valid.' }, { status: 400 });
}
