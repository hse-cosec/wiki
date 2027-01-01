---
title: Ответник. Справочник формул к коллоквиуму и экзамену
description: Сводная шпаргалка по всем билетам коллоквиума (механика, колебания, волны, СТО), экзамена по электродинамике (24 билета) и основам квантовой механики.
status: AI-draft
source: Коллоквиум_по_Физике_4_модуль_pdf.md, Ответник_на_экзамен_по_Физике_pdf.md, 97351_Физика_pdf.md
sidebar:
  order: 1
---

Краткая сводная шпаргалка для быстрого повторения перед коллоквиумом и экзаменом. Подробные выводы и доказательства находятся в [лекциях 1–10](../../).

---

## 1. Колебания, волны и СТО (коллоквиум, билеты 23–35)

| Тема | Ключевые формулы |
| :--- | :--- |
| Гармонические колебания | $x(t) = A\cos(\omega t + \varphi)$, $v = -A\omega\sin(\omega t + \varphi)$, $a = -\omega^2 x$, $E = \frac{1}{2}mA^2\omega^2$ |
| Маятники | Пружинный: $T = 2\pi\sqrt{m/k}$; математический: $T = 2\pi\sqrt{l/g}$; физический: $T = 2\pi\sqrt{J/(mgl)}$, $L = \frac{J_C}{ml} + l$ |
| Затухающие колебания | $\ddot{x} + 2\delta\dot{x} + \omega_0^2 x = 0$, $x = Ae^{-\delta t}\cos(\omega t + \varphi)$, $\omega = \sqrt{\omega_0^2 - \delta^2}$, $\theta = \delta T$, $\tau = 1/\delta$, $Q \approx \frac{\omega_0}{2\delta}$ |
| Вынужденные колебания | $A_2 = \frac{F_0/m}{\sqrt{(\omega_0^2 - \omega^2)^2 + 4\delta^2\omega^2}}$, $\tan\varphi_2 = \frac{2\delta\omega}{\omega_0^2 - \omega^2}$, $\omega_{\text{рез}} = \sqrt{\omega_0^2 - 2\delta^2}$ |
| Сложение колебаний | $A^2 = A_1^2 + A_2^2 + 2A_1 A_2\cos(\varphi_2 - \varphi_1)$; биения: $A_{\text{б}} = \left|2A\cos\frac{\Delta\omega}{2}t\right|$; Лиссажу: $\frac{\omega_x}{\omega_y} = \frac{N_y}{N_x}$ |
| Волны | $\xi = A\cos(\omega t - kx + \varphi_0)$, $k = \frac{2\pi}{\lambda}$, $v = \frac{\omega}{k}$, $u = \frac{d\omega}{dk} = v - \lambda\frac{dv}{d\lambda}$ |
| Стоячие волны | $\xi = 2A\cos(kx)\cos(\omega t)$; струна: $\nu_n = n\frac{v}{2L}$; закрытый с 1 конца резонатор: $\nu_n = (2n-1)\frac{v}{4L}$ |
| Преобразования Лоренца | $\gamma = \frac{1}{\sqrt{1 - \beta^2}}$, $\beta = \frac{v}{c}$; $\tau' = \gamma\tau$ (замедление времени); $l = l_0/\gamma$ (сокращение длины) |
| Сложение скоростей и интервал | $u_x = \frac{u'_x + v}{1 + vu'_x/c^2}$; $\Delta s^2 = c^2\Delta t^2 - \Delta x^2 - \Delta y^2 - \Delta z^2 = \text{inv}$ |
| Релятивистская динамика | $\vec{p} = \gamma m_0\vec{v}$, $E = \gamma m_0 c^2$, $E_0 = m_0 c^2$, $T = (\gamma - 1)m_0 c^2$, $E^2 - p^2 c^2 = m_0^2 c^4$ |

---

## 2. Электродинамика (экзамен, билеты 1–24)

### Уравнения Максвелла — сравнение интегральной и дифференциальной форм

| № | Интегральная форма | Дифференциальная форма | Смысл |
| :--- | :--- | :--- | :--- |
| 1 | $\displaystyle\oint_L \vec{E}\cdot d\vec{l} = -\int_S \frac{\partial\vec{B}}{\partial t}\cdot d\vec{S}$ | $\operatorname{rot}\vec{E} = -\dfrac{\partial\vec{B}}{\partial t}$ | Закон Фарадея (вихревое поле $\vec{E}$) |
| 2 | $\displaystyle\oint_L \vec{H}\cdot d\vec{l} = \int_S \left(\vec{j} + \frac{\partial\vec{D}}{\partial t}\right)\cdot d\vec{S}$ | $\operatorname{rot}\vec{H} = \vec{j} + \dfrac{\partial\vec{D}}{\partial t}$ | Закон Ампера–Максвелла (ток смещения) |
| 3 | $\displaystyle\oint_S \vec{D}\cdot d\vec{S} = Q_{\text{своб}}$ | $\operatorname{div}\vec{D} = \rho_{\text{своб}}$ | Теорема Гаусса для $\vec{D}$ |
| 4 | $\displaystyle\oint_S \vec{B}\cdot d\vec{S} = 0$ | $\operatorname{div}\vec{B} = 0$ | Отсутствие магнитных зарядов |

Материальные уравнения: $\vec{D} = \varepsilon\varepsilon_0\vec{E}$, $\vec{B} = \mu\mu_0\vec{H}$, $\vec{j} = \gamma\vec{E}$.

### Чек-лист расчётных формул

- **Поле типовых систем (Гаусс):** плоскость $\frac{\sigma}{2\varepsilon_0}$; конденсатор $\frac{\sigma}{\varepsilon_0}$; у поверхности проводника $\frac{\sigma}{\varepsilon_0}$; нить $\frac{\tau}{2\pi\varepsilon_0 r}$; внутри шара $\frac{\rho r}{3\varepsilon_0}$.
- **Диэлектрики:** $\vec{D} = \varepsilon_0\vec{E} + \vec{P}$, $\sigma' = P_n$, $\rho_{\text{связ}} = -\operatorname{div}\vec{P}$, $E_{1\tau} = E_{2\tau}$, $D_{2n} - D_{1n} = \sigma_{\text{своб}}$, $\frac{\tan\alpha_2}{\tan\alpha_1} = \frac{\varepsilon_2}{\varepsilon_1}$.
- **Конденсаторы:** плоский $\frac{\varepsilon\varepsilon_0 S}{d}$; сферический $\frac{4\pi\varepsilon\varepsilon_0 R_1 R_2}{R_2 - R_1}$; цилиндрический $\frac{2\pi\varepsilon\varepsilon_0 l}{\ln(R_2/R_1)}$.
- **Плотность энергии:** $w_E = \frac{\varepsilon\varepsilon_0 E^2}{2} = \frac{\vec{E}\cdot\vec{D}}{2}$; $w_B = \frac{B^2}{2\mu\mu_0} = \frac{\vec{B}\cdot\vec{H}}{2}$.
- **Постоянный ток:** $\operatorname{div}\vec{j} = -\frac{\partial\rho}{\partial t}$; $\vec{j} = \gamma(\vec{E} + \vec{E}_{\text{ст}})$; $w = \rho j^2 = \gamma E^2$; эффект Холла: $\Delta\varphi = \frac{1}{en}\frac{IB}{d}$.
- **Магнетизм:** Био–Савар–Лаплас $d\vec{B} = \frac{\mu_0}{4\pi}\frac{I[d\vec{l}\times\vec{r}]}{r^3}$; Ампер $d\vec{F} = I[d\vec{l}\times\vec{B}]$; Лоренц $\vec{F} = Q(\vec{E} + [\vec{v}\times\vec{B}])$.
- **Индукция и $RL$-цепь:** $\mathcal{E}_i = -\frac{d\Phi}{dt}$; $L_{\text{сол}} = \mu\mu_0\frac{N^2 S}{l}$; размыкание $I_0 e^{-Rt/L}$; замыкание $I_0(1 - e^{-Rt/L})$.
- **Колебательный контур:** $\omega_0 = \frac{1}{\sqrt{LC}}$; резонанс тока $\omega_{I\text{ рез}} = \omega_0$; резонанс напряжений $\omega_{U\text{ рез}} = \sqrt{\omega_0^2 - 2\delta^2}$.
- **ЭМ волны:** $v = \frac{c}{\sqrt{\varepsilon\mu}}$; $\sqrt{\varepsilon\varepsilon_0}E = \sqrt{\mu\mu_0}H$; вектор Умова–Пойнтинга $\vec{S} = [\vec{E}\times\vec{H}]$; световое давление $p = w(1 + \rho)$.

---

## 3. Квантовая механика (экспресс-сводка)

- **Волна де Бройля:** $\lambda = \frac{h}{p} = \frac{h}{mv}$.
- **Неопределённости Гейзенберга:** $\Delta x\,\Delta p_x \ge h$, $\Delta E\,\Delta t \ge h$.
- **Уравнение Шрёдингера:** $i\hbar\frac{\partial\Psi}{\partial t} = \hat{H}\Psi$, стационарное: $-\frac{\hbar^2}{2m}\Delta\psi + U\psi = E\psi$.
- **Бесконечная потенциальная яма ($0 \le x \le a$):** $E_n = \frac{\pi^2\hbar^2 n^2}{2ma^2}$, $\psi_n = \sqrt{\frac{2}{a}}\sin\frac{\pi n x}{a}$.
- **Туннелирование:** $D = D_0 \exp\!\left(-\frac{2}{\hbar}\int_0^a \sqrt{2m(U(x) - E)}\,dx\right)$.
- **Гармонический осциллятор:** $E_n = \hbar\omega_0(n + \frac{1}{2})$, $\Delta n = \pm 1$.
- **Моменты и спин:** $L_l = \hbar\sqrt{l(l+1)}$, $p_{mz} = -\mu_B m_l$, $\mu_B = \frac{e\hbar}{2m}$, $s = \frac{1}{2}$, $m_s = \pm\frac{1}{2}$.
- **Закон Мозли:** $\omega = R(Z - \sigma)^2\left(\frac{1}{n_1^2} - \frac{1}{n_2^2}\right)$, граница тормозного спектра: $\lambda_{\min} = \frac{hc}{eU}$.

:::caution[Типичные ловушки на экзамене]
1. Не путай **резонансную частоту тока** ($\omega_0 = 1/\sqrt{LC}$) и **резонансную частоту напряжения на конденсаторе / амплитуды** ($\sqrt{\omega_0^2 - 2\delta^2} < \omega_0$).
2. При записи уравнений Максвелла в веществе помни, что в теореме Гаусса для $\vec{D}$ стоят только **свободные** заряды, а в циркуляции $\vec{H}$ — только **макротоки** (и ток смещения).
3. В электростатике $\vec{E} = -\operatorname{grad}\varphi$, а при переменном магнитном поле $\operatorname{rot}\vec{E} = -\partial\vec{B}/\partial t \neq 0$, поэтому поле уже **непотенциально**.
4. Для маятников период математического маятника $2\pi\sqrt{l/g}$ **не зависит от массы**, а у физического маятника приведённая длина $L = \frac{J_C}{ml} + l$ всегда **строго больше** $l$.
:::
