---
title: Практика 1. ЭФР, оценки параметров и их сравнение
description: Практические задачи по моделированию распределений, построению ЭФР, методу моментов, ММП, неравенству Рао–Крамера, достаточным статистикам и теореме Рао–Блекуэлла–Колмогорова.
status: AI-draft
source: hw-01_ipynb.md, hw-02.md, 20313_homework-3_ipynb.md, Лекции_по_курсу_Математическая_статистика__pdf.md
sidebar:
  order: 1
---

Практикум закрепляет материал [Лекций 1–5](../../lectures/01-intro-empirical/) и опирается на задания из домашних работ курса (моделирование Бернулли и треугольного распределения, построение ЭФР, нахождение и сравнение оценок).

---

## Задача 1. Треугольное распределение (плотность, ФР и генерация)

Рассмотрим непрерывное треугольное распределение на отрезке $[0, 1]$ с модой $\theta \in (0, 1)$:

$$
f_\theta(x) =
\begin{cases}
\dfrac{2x}{\theta}, & x \in [0, \theta], \\[8pt]
\dfrac{2(1 - x)}{1 - \theta}, & x \in (\theta, 1], \\[6pt]
0, & \text{иначе.}
\end{cases}
$$

**Требуется:**
1. Найти функцию распределения $F_\theta(t)$.
2. Найти математическое ожидание $\mathbb{E}\xi$ и дисперсию $\mathbb{D}\xi$.
3. Выписать алгоритм генерации выборки методом обратной функции из $U \sim R(0, 1)$.

<details>
<summary>Решение</summary>

1. **Функция распределения**:
   - при $t < 0$: $F_\theta(t) = 0$;
   - при $0 \le t \le \theta$:
     $$
     F_\theta(t) = \int_0^t \frac{2x}{\theta}\,dx = \frac{t^2}{\theta};
     $$
   - при $\theta < t \le 1$:
     $$
     F_\theta(t) = \theta + \int_\theta^t \frac{2(1-x)}{1-\theta}\,dx = 1 - \frac{(1 - t)^2}{1 - \theta} = \frac{t(2 - t) - \theta}{1 - \theta};
     $$
   - при $t > 1$: $F_\theta(t) = 1$.

2. **Математическое ожидание и дисперсия** (из ДЗ-2):
   $$
   \mathbb{E}\xi = \frac{1 + \theta}{3}, \qquad \mathbb{D}\xi = \frac{1 - \theta + \theta^2}{18}.
   $$

3. **Метод обратной функции**: приравнивая $u = F_\theta(t)$ при $u \sim R(0, 1)$:
   $$
   t = F_\theta^{-1}(u) =
   \begin{cases}
   \sqrt{\theta u}, & 0 \le u \le \theta, \\[4pt]
   1 - \sqrt{(1 - \theta)(1 - u)}, & \theta < u \le 1.
   \end{cases}
   $$

</details>

```python
import numpy as np

def sample_triangular(size: int, theta: float = 0.2) -> np.ndarray:
    u = np.random.uniform(0.0, 1.0, size=size)
    return np.where(
        u <= theta,
        np.sqrt(theta * u),
        1.0 - np.sqrt((1.0 - theta) * (1.0 - u)),
    )

def ecdf(sample: np.ndarray, grid: np.ndarray) -> np.ndarray:
    sample_sorted = np.sort(sample)
    return np.searchsorted(sample_sorted, grid, side="right") / len(sample_sorted)
```

---

## Задача 2. Сравнение оценок $2\bar{X}$ и $\frac{n+1}{n}X_{(n)}$ для $R(0, \theta]$

Пусть $X_1, \dots, X_n$ — выборка из равномерного распределения $R(0, \theta]$, $\theta > 0$.

1. Проверьте, что $\hat{\theta}_1 = 2\bar{X}$ и $\hat{\theta}_2 = \frac{n+1}{n}X_{(n)}$ — несмещённые и состоятельные оценки для $\theta$.
2. Сравните их дисперсии (MSE) при $n \ge 2$.
3. Какая из оценок является оптимальной (UMVUE)?

<details>
<summary>Решение</summary>

1. Для $\xi \sim R(0, \theta]$ имеем $\mathbb{E}_\theta \xi = \frac{\theta}{2}$, $\mathbb{D}_\theta \xi = \frac{\theta^2}{12}$.
   - $\mathbb{E}_\theta \hat{\theta}_1 = 2 \cdot \frac{\theta}{2} = \theta$ (несмещённая).
     $\mathbb{D}_\theta \hat{\theta}_1 = \frac{4}{n} \cdot \frac{\theta^2}{12} = \frac{\theta^2}{3n} \to 0$ (состоятельная).
   - Плотность $X_{(n)}$ равна $f_{X_{(n)}}(y) = \frac{n y^{n-1}}{\theta^n}$ на $[0, \theta]$, откуда:
     $$
     \mathbb{E}_\theta X_{(n)} = \frac{n}{n+1}\theta, \qquad \mathbb{E}_\theta X_{(n)}^2 = \frac{n}{n+2}\theta^2.
     $$
     Значит $\mathbb{E}_\theta \hat{\theta}_2 = \theta$ (несмещённая), и:
     $$
     \mathbb{D}_\theta \hat{\theta}_2 = \left(\frac{n+1}{n}\right)^2 \left(\frac{n}{n+2} - \frac{n^2}{(n+1)^2}\right)\theta^2 = \frac{\theta^2}{n(n+2)} \to 0 \quad (\text{состоятельная}).
     $$

2. Сравнение дисперсий:
   $$
   \frac{\mathbb{D}_\theta \hat{\theta}_1}{\mathbb{D}_\theta \hat{\theta}_2} = \frac{\theta^2 / (3n)}{\theta^2 / (n(n+2))} = \frac{n + 2}{3}.
   $$
   При $n = 1$ оценки совпадают; при всех $n \ge 2$ дисперсия $\hat{\theta}_2$ строго меньше, причём выигрыш растёт линейно с ростом $n$ (порядок $O(n^{-2})$ против $O(n^{-1})$).

3. В [Лекции 5](../../lectures/05-sufficient-statistics/) доказано, что $X_{(n)}$ — полная достаточная статистика для $R(0, \theta]$. По теореме Лемана–Шеффе $\hat{\theta}_2 = \frac{n+1}{n}X_{(n)}$ — **единственная оптимальная несмещённая оценка** для $\theta$.

</details>

---

## Задача 3. ОМП и оптимальность в гамма-модели $\Gamma(1/\theta, 1)$

Пусть $X_1, \dots, X_n$ — выборка из показательного (частного случая гамма) распределения с плотностью

$$
f_\theta(x) = \frac{1}{\theta} e^{-x/\theta}\,\mathbf{1}(x > 0), \qquad \theta > 0.
$$

1. Найдите ОМП для $\theta$.
2. Найдите информацию Фишера $i(\theta)$ и проверьте эффективность ОМП.
3. Докажите, что $T(X) = \frac{n}{n+1}\bar{X}^2$ — оптимальная несмещённая оценка для $\theta^2$.

<details>
<summary>Решение</summary>

1. Логарифмическая функция правдоподобия:
   $$
   \ln L(x; \theta) = -n \ln \theta - \frac{1}{\theta} \sum_{i=1}^{n} x_i.
   $$
   Дифференцируя по $\theta$ и приравнивая к нулю:
   $$
   -\frac{n}{\theta} + \frac{1}{\theta^2} \sum_{i=1}^{n} x_i = 0 \implies \hat{\theta} = \bar{X}.
   $$

2. Вторая производная:
   $$
   \frac{\partial^2 \ln f_\theta(x)}{\partial \theta^2} = \frac{1}{\theta^2} - \frac{2x}{\theta^3}.
   $$
   Поскольку $\mathbb{E}_\theta X_1 = \theta$, получаем:
   $$
   i(\theta) = -\mathbb{E}_\theta\left[\frac{1}{\theta^2} - \frac{2X_1}{\theta^3}\right] = \frac{1}{\theta^2}.
   $$
   Дисперсия ОМП: $\mathbb{D}_\theta \bar{X} = \frac{\mathbb{D}_\theta X_1}{n} = \frac{\theta^2}{n} = \frac{1}{n i(\theta)}$. Следовательно, $\bar{X}$ — **эффективная** оценка для $\theta$.

3. Семейство является экспоненциальным с $B(x) = x$, $A(\theta) = -\frac{1}{\theta}$. По теореме о полноте экспоненциальных семейств $\sum X_i$ (а значит и $\bar{X}$) — полная достаточная статистика. Найдём математическое ожидание $T(X)$:
   $$
   \mathbb{E}_\theta T(X) = \frac{n}{n+1}\bigl(\mathbb{D}_\theta \bar{X} + (\mathbb{E}_\theta \bar{X})^2\bigr) = \frac{n}{n+1}\left(\frac{\theta^2}{n} + \theta^2\right) = \theta^2.
   $$
   По теореме Лемана–Шеффе $T(X)$ — единственная оптимальная несмещённая оценка для $\theta^2$.

</details>

---

**Далее:** [Практика 2. Проверка гипотез, критерии согласия и непараметрические тесты](../02-hypotheses-practice/)
