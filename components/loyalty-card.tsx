"use client"

import { useEffect, useState } from "react"
import {
  getMyLoyaltyTransactions,
} from "@/app/actions/loyalty"
import { LOYALTY_REWARDS } from "@/lib/loyalty"
import { useLanguage } from "@/lib/i18n"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Star, Gift } from "lucide-react"
import type { LoyaltyTransaction } from "@/lib/types/database"

interface Props {
  points: number
}

export function LoyaltyCard({ points }: Props) {
  const { language } = useLanguage()
  const [tx, setTx] = useState<LoyaltyTransaction[]>([])

  useEffect(() => {
    getMyLoyaltyTransactions().then((data) =>
      setTx(data as LoyaltyTransaction[]),
    )
  }, [])

  // Find next reward tier
  const nextReward =
    LOYALTY_REWARDS.find((r) => r.points > points) ??
    LOYALTY_REWARDS[LOYALTY_REWARDS.length - 1]
  const previousTierPoints =
    LOYALTY_REWARDS.filter((r) => r.points <= points).slice(-1)[0]?.points ?? 0
  const progressDenominator = nextReward.points - previousTierPoints
  const progressNumerator = points - previousTierPoints
  const progress =
    progressDenominator > 0
      ? Math.min(100, Math.round((progressNumerator / progressDenominator) * 100))
      : 100

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="font-serif flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gold" />
          {language === "fr" ? "Programme Fidélité" : "Loyalty Program"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <div className="text-3xl font-semibold flex items-center gap-2">
                <Star className="w-6 h-6 text-gold" />
                {points}
                <span className="text-sm font-normal text-muted-foreground">
                  {language === "fr" ? "points" : "points"}
                </span>
              </div>
            </div>
            <Badge variant="secondary" className="gap-1">
              <Gift className="w-3 h-3" />
              {nextReward.points - points > 0
                ? `${nextReward.points - points} ${language === "fr" ? "pts pour" : "pts to"}`
                : language === "fr"
                  ? "Récompense disponible"
                  : "Reward unlocked"}
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{previousTierPoints} pts</span>
            <span>
              {nextReward.points} pts —{" "}
              {language === "fr" ? nextReward.label_fr : nextReward.label_en}
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium mb-2">
            {language === "fr" ? "Récompenses" : "Rewards"}
          </h4>
          <div className="grid sm:grid-cols-2 gap-2">
            {LOYALTY_REWARDS.map((r) => {
              const unlocked = points >= r.points
              return (
                <div
                  key={r.points}
                  className={`p-3 rounded-lg border ${
                    unlocked
                      ? "bg-gold/10 border-gold/30"
                      : "bg-muted/30 border-border"
                  }`}
                >
                  <div className="text-sm font-medium">
                    {language === "fr" ? r.label_fr : r.label_en}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.points} pts {unlocked && "✓"}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {tx.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">
              {language === "fr" ? "Historique récent" : "Recent activity"}
            </h4>
            <div className="space-y-1">
              {tx.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between text-sm p-2 rounded bg-muted/30"
                >
                  <div>
                    <div>
                      {t.reason === "signup_bonus"
                        ? language === "fr"
                          ? "Bonus d'inscription"
                          : "Signup bonus"
                        : t.reason === "booking_confirmed"
                          ? language === "fr"
                            ? "Réservation confirmée"
                            : "Booking confirmed"
                          : t.reason === "booking_completed"
                            ? language === "fr"
                              ? "Service complété"
                              : "Service completed"
                            : t.reason}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(t.created_at).toLocaleDateString(
                        language === "fr" ? "fr-CA" : "en-CA",
                      )}
                    </div>
                  </div>
                  <div
                    className={`font-semibold ${
                      t.points >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {t.points >= 0 ? "+" : ""}
                    {t.points}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
