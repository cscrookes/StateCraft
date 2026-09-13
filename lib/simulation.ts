// Country simulation engine — pure, deterministic model.
export type EnergyId = "coal" | "gas" | "nuclear" | "renewable"
export type ClimateId = "temperate" | "arid" | "tropical" | "arctic"
export type GovernmentId = "democracy" | "monarchy" | "technocracy" | "autocracy"
export type ImmigrationId = "closed" | "moderate" | "open"
export type IndustryId = "technology" | "tourism" | "manufacturing" | "agriculture" | "finance" | "energy" | "healthcare" | "creative"

export interface CountryInputs {
  population: number
  countrySize: number // units of 100,000 km²
  preservedLand: number // % of land reserved or preserved
  preservedAccess: boolean // allow infrastructure and tourism in preserved land
  focusIndustries: IndustryId[]
  policies: string[]
  lowIncome: number
  middleClass: number
  wealthy: number
  lowIncomeGdp: number
  middleClassGdp: number
  wealthyGdp: number
  lowIncomeTax: number
  middleClassTax: number
  wealthyTax: number
  healthcare: number // % of revenue
  education: number
  military: number
  environmentPolicy: number
  debtRepayment: number
  industry: number
  energy: EnergyId
  climate: ClimateId
  government: GovernmentId
  immigration: ImmigrationId
}

export const defaultInputs: CountryInputs = {
  population: 50, countrySize: 8, preservedLand: 18, preservedAccess: false, focusIndustries: ["technology", "healthcare"], policies: ["freeHealthcare", "publicEducation"], lowIncome: 35, middleClass: 50, wealthy: 15,
  lowIncomeGdp: 12, middleClassGdp: 48, wealthyGdp: 40, lowIncomeTax: 8, middleClassTax: 28, wealthyTax: 48,
  healthcare: 22, education: 18, military: 12, environmentPolicy: 8, debtRepayment: 10,
  industry: 50, energy: "gas", climate: "temperate", government: "democracy", immigration: "moderate",
}
export interface Option<T extends string> { id: T; label: string; description: string }
export const industryOptions: Option<IndustryId>[] = [
  { id: "technology", label: "Technology", description: "High-value innovation and digital exports" },
  { id: "tourism", label: "Tourism", description: "Services, hospitality, and cultural appeal" },
  { id: "manufacturing", label: "Manufacturing", description: "Factories, exports, and skilled labor" },
  { id: "agriculture", label: "Agriculture", description: "Food security and land-based exports" },
  { id: "finance", label: "Finance", description: "Capital markets and global services" },
  { id: "energy", label: "Energy", description: "Fuel production and energy exports" },
  { id: "healthcare", label: "Healthcare", description: "Medical services and life sciences" },
  { id: "creative", label: "Creative", description: "Media, design, and cultural exports" },
]
export const policyOptions = [
  { id: "freeHealthcare", label: "Universal healthcare", description: "Free essential care for all citizens" },
  { id: "publicEducation", label: "Free public education", description: "State-funded education through university" },
  { id: "carbonTax", label: "Carbon tax", description: "Price emissions to fund the transition" },
  { id: "welfare", label: "Income support", description: "Transfers for households below the poverty line" },
  { id: "tradeOpen", label: "Open trade", description: "Lower barriers to imports and exports" },
  { id: "housing", label: "Affordable housing", description: "Public investment to reduce housing costs" },
] as const
export const energyOptions: Option<EnergyId>[] = [
  { id: "coal", label: "Coal", description: "Cheap power, heavy pollution" }, { id: "gas", label: "Natural Gas", description: "Balanced cost and emissions" },
  { id: "nuclear", label: "Nuclear", description: "Clean and powerful, costly to build" }, { id: "renewable", label: "Renewable", description: "Green future, slower ramp-up" },
]
export const climateOptions: Option<ClimateId>[] = [
  { id: "temperate", label: "Temperate", description: "Mild seasons, fertile land" }, { id: "arid", label: "Arid", description: "Dry deserts, scarce water" },
  { id: "tropical", label: "Tropical", description: "Lush but disease-prone" }, { id: "arctic", label: "Arctic", description: "Harsh cold, tough logistics" },
]
export const governmentOptions: Option<GovernmentId>[] = [
  { id: "democracy", label: "Democracy", description: "High freedom, slower to act" }, { id: "monarchy", label: "Monarchy", description: "Tradition and steady order" },
  { id: "technocracy", label: "Technocracy", description: "Experts optimize the economy" }, { id: "autocracy", label: "Autocracy", description: "Iron order, low freedom" },
]
export const immigrationOptions: Option<ImmigrationId>[] = [
  { id: "closed", label: "Closed", description: "Borders sealed, stable culture" }, { id: "moderate", label: "Moderate", description: "Managed, selective intake" }, { id: "open", label: "Open", description: "Growth and labor, integration strain" },
]
const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n))
export interface Insight { tone: "good" | "warn" | "bad"; text: string }
export interface MetricResult { key: string; label: string; value: number }
export interface IndustryResult { id: IndustryId; label: string; share: number; value: number; aligned: boolean }
export interface FreedomResult { social: number; economic: number; political: number }
export interface SimResult { metrics: MetricResult[]; pollution: number; density: number; tourismIncome: number; gdp: number; revenue: number; spending: number; spendingPercent: number; balance: number; debtRepayment: number; score: number; grade: string; verdict: string; insights: Insight[]; industries: IndustryResult[]; freedoms: FreedomResult }
const energyData: Record<EnergyId, { econ: number; pollution: number; env: number }> = { coal: { econ: 10, pollution: 38, env: -16 }, gas: { econ: 7, pollution: 22, env: -8 }, nuclear: { econ: 9, pollution: 5, env: -2 }, renewable: { econ: 4, pollution: 0, env: 14 } }
const climateData: Record<ClimateId, { health: number; econ: number; env: number }> = { temperate: { health: 6, econ: 4, env: 2 }, arid: { health: -4, econ: -5, env: -6 }, tropical: { health: -7, econ: 2, env: 4 }, arctic: { health: -5, econ: -6, env: 0 } }
const govData: Record<GovernmentId, { econ: number; happiness: number; stability: number }> = { democracy: { econ: 4, happiness: 12, stability: 2 }, monarchy: { econ: 2, happiness: 3, stability: 8 }, technocracy: { econ: 10, happiness: -1, stability: 4 }, autocracy: { econ: 5, happiness: -14, stability: 10 } }
const immigrationData: Record<ImmigrationId, { econ: number; happiness: number }> = { closed: { econ: -2, happiness: 2 }, moderate: { econ: 5, happiness: 1 }, open: { econ: 10, happiness: -3 } }
const industryBase: Record<IndustryId, number> = { technology: 18, tourism: 10, manufacturing: 20, agriculture: 14, finance: 15, energy: 12, healthcare: 6, creative: 5 }
const industryPolicies: Partial<Record<IndustryId, string[]>> = { technology: ["publicEducation", "tradeOpen"], tourism: ["housing", "tradeOpen"], manufacturing: ["tradeOpen", "publicEducation"], agriculture: ["environmentalProtection", "tradeOpen"], finance: ["tradeOpen"], energy: ["carbonTax"], healthcare: ["freeHealthcare", "publicEducation"], creative: ["publicEducation", "tradeOpen"] }

export function simulate(input: CountryInputs): SimResult {
  const energy = energyData[input.energy], climate = climateData[input.climate], gov = govData[input.government], immig = immigrationData[input.immigration]
  const landAreaKm2 = input.countrySize * 100000
  const preservedArea = landAreaKm2 * (input.preservedLand / 100)
  const usableArea = Math.max(1000, landAreaKm2 - preservedArea)
  const density = (input.population * 1000000) / usableArea
  const densityPressure = clamp((density / 180) * 100)
  const popPressure = (input.population / 500) * 18 + densityPressure * .22
  const taxRate = (input.lowIncome * input.lowIncomeTax + input.middleClass * input.middleClassTax + input.wealthy * input.wealthyTax) / 100
  const freedomSeed = clamp(48 + gov.happiness * 1.3 + gov.econ * .8 + (input.government === "democracy" ? 18 : input.government === "autocracy" ? -22 : 0) + (input.policies.includes("tradeOpen") ? 8 : 0) + (input.policies.includes("welfare") ? 4 : 0) - taxRate * .08)
  const pollution = clamp(input.industry * .55 + energy.pollution - input.environmentPolicy * .5 + densityPressure * .22 - input.preservedLand * .18)
  const environment = clamp(55 - input.industry * .45 + input.environmentPolicy * .4 + energy.env + climate.env - densityPressure * .22 + input.preservedLand * .42)
  const industryBonus = input.focusIndustries.reduce((sum, id) => sum + ({ technology: 9, tourism: 6, manufacturing: 8, agriculture: 4, finance: 8, energy: 6, healthcare: 6, creative: 5 }[id] ?? 0), 0)
  const policyBonus = input.policies.reduce((sum, id) => sum + ({ freeHealthcare: 3, publicEducation: 4, carbonTax: -2, welfare: 2, tradeOpen: 4, housing: 2 }[id] ?? 0), 0)
  const tourismBonus = input.focusIndustries.includes("tourism") ? climate.econ * 1.4 + environment * .16 - pollution * .08 + (input.policies.includes("housing") ? 2 : 0) : 0
  const densityEconomyPenalty = Math.max(0, densityPressure - 45) * .16
  const preservedEconomyEffect = input.preservedAccess ? input.preservedLand * .05 : -input.preservedLand * .035
  // Baseline policy capacity is amplified later by the GDP share of aligned industries.
  const policyEffectiveness = 1 + input.policies.length * .08
  const economy = clamp(40 + freedomSeed * .08 + input.industry * .35 + input.education * .22 - (taxRate - 35) * .35 + energy.econ + climate.econ + gov.econ + immig.econ - input.environmentPolicy * .08 - densityEconomyPenalty + Math.min(8, input.countrySize * .2) + preservedEconomyEffect + industryBonus + policyBonus + tourismBonus)
  const health = clamp(45 + input.healthcare * .46 + environment * .24 + climate.health - pollution * .26 - popPressure * .32 + (input.policies.includes("freeHealthcare") ? 10 * policyEffectiveness : 0) + (input.policies.includes("housing") ? 4 * policyEffectiveness : 0) + (input.policies.includes("publicEducation") ? 2 * policyEffectiveness : 0))
  const densityHappinessPenalty = Math.max(0, densityPressure - 35) * .18
  const baseGDP = Math.round(input.population * (economy / 50) * 2.4 * (0.78 + freedomSeed * .004))
  const industryScores = (Object.keys(industryBase) as IndustryId[]).map((id) => { const aligned = (industryPolicies[id] ?? []).some((policy) => input.policies.includes(policy)); const focusBoost = input.focusIndustries.includes(id) ? 1.65 : 1; const climateFit = id === "tourism" ? (climate.econ + environment * .12 - pollution * .08) / 100 : 0; return { id, label: industryOptions.find((i) => i.id === id)?.label ?? id, aligned, raw: industryBase[id] * focusBoost * (1 + (aligned ? .22 : 0) + climateFit) } })
  const industryTotal = industryScores.reduce((sum, item) => sum + item.raw, 0)
  const industries = industryScores.map((item) => ({ id: item.id, label: item.label, aligned: item.aligned, share: Math.round(item.raw / industryTotal * 100), value: Math.round(baseGDP * item.raw / industryTotal) }))
  // Policies are more effective when they support industries that actually matter.
  // A policy aligned with 40% of GDP should do substantially more than one aligned with 4%.
  const alignedGdpShare = industries.filter((item) => item.aligned).reduce((sum, item) => sum + item.share, 0)
  const alignedPolicyEffectiveness = policyEffectiveness + alignedGdpShare / 100 * .55
  const tourismShare = industries.find((item) => item.id === "tourism")?.share ?? 0
  const gdp = Math.round(baseGDP * (1 + (input.policies.includes("tradeOpen") ? .07 : 0) + (input.policies.includes("carbonTax") ? -.012 : 0) + tourismShare * .0015 + (alignedGdpShare / 100) * .12))
  const revenue = Math.round(gdp * (taxRate / 100))
  const spending = Math.round(revenue * ((input.healthcare + input.education + input.military + input.environmentPolicy + input.debtRepayment) / 100))
  const spendingPercent = Math.round((spending / (revenue || 1)) * 100)
  const balance = revenue - spending
  const deficitRatio = balance / (gdp || 1)
  const happiness = clamp(50 + freedomSeed * .1 - taxRate * .32 + input.healthcare * .34 + input.education * .2 - input.military * .17 + environment * .16 + economy * .16 + gov.happiness + immig.happiness - pollution * .16 - densityHappinessPenalty * 1.35 + deficitRatio * 48 + (input.policies.includes("welfare") ? 5 * alignedPolicyEffectiveness : 0) + (input.policies.includes("publicEducation") ? 4 * alignedPolicyEffectiveness : 0) + (input.policies.includes("housing") ? 4 * alignedPolicyEffectiveness : 0))
  const stability = clamp(45 + freedomSeed * .04 + input.military * .18 + happiness * .25 + gov.stability + deficitRatio * 50 - Math.abs(taxRate - 40) * .1 - (input.immigration === "open" ? 6 : 0))
  const metrics = [{ key: "happiness", label: "Happiness", value: Math.round(happiness) }, { key: "economy", label: "Economy", value: Math.round(economy) }, { key: "environment", label: "Environment", value: Math.round(environment) }, { key: "health", label: "Health", value: Math.round(health) }, { key: "stability", label: "Stability", value: Math.round(stability) }]
  const score = Math.round((happiness + economy + environment + health + stability) / 5)
  const insights = buildInsights({ happiness, economy, environment, health, stability, pollution, balance, spendingPercent, input })
  const tourismIncome = Math.round(gdp * (input.focusIndustries.includes("tourism") ? Math.max(0, .025 + environment * .001 + climate.econ * .002 - pollution * .0008 + input.preservedLand * .0005 + (input.preservedAccess ? input.preservedLand * .001 : 0)) : 0))
  const freedoms = { social: Math.round(clamp(48 + gov.happiness * 2 + (input.policies.includes("welfare") ? 8 : 0) + (input.policies.includes("housing") ? 5 : 0) - pollution * .12 - densityPressure * .06)), economic: Math.round(clamp(46 + gov.econ * 2 + (input.policies.includes("tradeOpen") ? 14 : 0) - taxRate * .18 - (input.policies.includes("carbonTax") ? 3 : 0))), political: Math.round(clamp(45 + (input.government === "democracy" ? 38 : input.government === "monarchy" ? 20 : input.government === "technocracy" ? 12 : -20) + (input.policies.includes("tradeOpen") ? 4 : 0))) }
  return { metrics, pollution: Math.round(pollution), density: Math.round(density * 10) / 10, tourismIncome, gdp, revenue, spending, spendingPercent, balance, debtRepayment: Math.round(revenue * input.debtRepayment / 100), score, grade: gradeFor(score), verdict: verdictFor(score), insights, industries, freedoms }
}
function gradeFor(s: number) { return s >= 90 ? "S" : s >= 80 ? "A" : s >= 68 ? "B" : s >= 55 ? "C" : s >= 40 ? "D" : "F" }
function verdictFor(s: number) { return s >= 90 ? "A utopia the world envies." : s >= 80 ? "A thriving, well-run nation." : s >= 68 ? "Stable and generally prosperous." : s >= 55 ? "Getting by, with rough edges." : s >= 40 ? "Strained and struggling." : "On the brink of collapse." }
function buildInsights(s: { happiness: number; economy: number; environment: number; health: number; stability: number; pollution: number; balance: number; spendingPercent: number; input: CountryInputs }): Insight[] {
  const out: Insight[] = []
  if (s.environment < 25) out.push({ tone: "bad", text: "Smog blankets your cities and rivers run toxic." }); else if (s.environment > 75) out.push({ tone: "good", text: "Pristine wilderness draws eco-tourists worldwide." })
  if (s.spendingPercent > 100) out.push({ tone: "bad", text: `Commitments reach ${s.spendingPercent}% of revenue — borrowing is required.` }); else if (s.balance > 0) out.push({ tone: "good", text: `A $${s.balance}B surplus funds your ambitions.` })
  if (s.happiness < 30) out.push({ tone: "bad", text: "Discontent spreads — protests fill the streets." }); else if (s.happiness > 75) out.push({ tone: "good", text: "Citizens report some of the highest life satisfaction on record." })
  if (s.economy > 78) out.push({ tone: "good", text: "Your economy is booming and jobs are plentiful." }); else if (s.economy < 30) out.push({ tone: "bad", text: "Recession bites; unemployment climbs." })
  if (s.stability < 30) out.push({ tone: "bad", text: "Unrest threatens the government's grip on power." }); if (s.pollution > 70) out.push({ tone: "warn", text: "Pollution levels are triggering public health warnings." })
  if (s.input.debtRepayment > 25) out.push({ tone: "warn", text: "Heavy debt repayment limits room for new programs." })
  if (s.input.population / Math.max(0.1, s.input.countrySize * (1 - s.input.preservedLand / 100)) > 250) out.push({ tone: "warn", text: "Crowding is putting pressure on housing, transport, and public services." })
  if (out.length === 0) out.push({ tone: "warn", text: "The nation ticks along — no crisis, no triumph. Push a lever." })
  return out
}
