---
title: Лекция 8. Электромагнитная индукция, уравнения Максвелла и ЭМ волны
description: Закон Фарадея и правило Ленца, самоиндукция и взаимная индукция, энергия магнитного поля, вихревое электрическое поле, ток смещения, система уравнений Максвелла, колебательный контур, резонанс, электромагнитные волны и вектор Умова–Пойнтинга.
status: AI-draft
source: Ответник_на_экзамен_по_Физике_pdf.md
sidebar:
  order: 8
---

## 1. Электромагнитная индукция и индуктивность (билет 18)

При движении проводника в магнитном поле $\vec{B}$ со скоростью $\vec{v}$ на свободные электроны действует сила Лоренца $\vec{F} = e[\vec{v} \times \vec{B}]$, играющая роль сторонней силы с напряжённостью $\vec{E}_{\text{ст}} = [\vec{v} \times \vec{B}]$.

:::note[Закон Фарадея и правило Ленца]
ЭДС электромагнитной индукции в замкнутом контуре численно равна и противоположна по знаку скорости изменения магнитного потока через поверхность, ограниченную контуром:

$$
\mathcal{E}_i = -\frac{d\Phi}{dt}
$$

Для катушки из $N$ витков (потокосцепление $\Psi = \sum \Phi_i = N\Phi$): $\mathcal{E}_i = -\dfrac{d\Psi}{dt}$.

**Правило Ленца:** индукционный ток направлен так, чтобы его собственное магнитное поле **препятствовало** изменению внешнего магнитного потока, вызывающего этот ток.
:::

### Самоиндукция и переходные процессы в $RL$-цепи

Потокосцепление контура пропорционально силе тока: $\Psi = LI$, где $L$ — **индуктивность контура** (Гн). Для длинного соленоида длиной $l$, площадью сечения $S$ и числом витков $N$ с сердечником проницаемости $\mu$:

$$
B = \mu\mu_0\frac{NI}{l}, \qquad L = \mu\mu_0\frac{N^2 S}{l}
$$

При неизменной геометрии контура ($L = \text{const}$) ЭДС самоиндукции равна $\mathcal{E}_s = -L\dfrac{dI}{dt}$.

- **Размыкание цепи** ($IR = -L\frac{dI}{dt}$): ток экспоненциально убывает с постоянной времени $\tau = \dfrac{L}{R}$:

$$
I(t) = I_0 e^{-t/\tau} = I_0 e^{-\frac{R}{L}t}
$$

- **Замыкание цепи** ($IR = \mathcal{E} - L\frac{dI}{dt}$, $I_0 = \mathcal{E}/R$): ток нарастает до установившегося значения:

$$
I(t) = I_0\!\left(1 - e^{-\frac{R}{L}t}\right)
$$

### Взаимная индукция

Для двух магнитно-связанных контуров:

$$
\Psi_2 = L_{21} I_1, \quad \mathcal{E}_{i2} = -L_{21}\frac{dI_1}{dt}; \qquad \Psi_1 = L_{12} I_2, \quad \mathcal{E}_{i1} = -L_{12}\frac{dI_2}{dt}
$$

В отсутствие ферромагнетика коэффициенты взаимной индукции равны ($L_{12} = L_{21}$). Для двух обмоток на общем тороидальном сердечнике $L_{12} = L_{21} = \mu\mu_0\dfrac{N_1 N_2 S}{l}$.

---

## 2. Энергия магнитного поля (билет 19)

Энергия магнитного поля катушки индуктивности $L$ с током $I$:

$$
W = \frac{LI^2}{2}
$$

Для соленоида (подставляя $L = \mu\mu_0 N^2 S/l$ и $B = \mu\mu_0 NI/l$):

$$
w = \frac{W}{V} = \frac{B^2}{2\mu\mu_0} = \frac{\mu\mu_0 H^2}{2} = \frac{\vec{B}\cdot\vec{H}}{2}, \qquad W = \int_V w\,dV
$$

---

## 3. Вихревое электрическое поле, ток смещения и уравнения Максвелла (билеты 20–22)

### Вихревое электрическое поле

По гипотезе Максвелла, всякое переменное магнитное поле возбуждает в окружающем пространстве **вихревое электрическое поле** $\vec{E}_B$:

$$
\oint_L \vec{E}_B\cdot d\vec{l} = -\int_S \frac{\partial\vec{B}}{\partial t}\cdot d\vec{S} \implies \operatorname{rot}\vec{E}_B = -\frac{\partial\vec{B}}{\partial t}
$$

Для суммарного поля $\vec{E} = \vec{E}_q + \vec{E}_B$ (с учётом $\operatorname{rot}\vec{E}_q = 0$): $\operatorname{rot}\vec{E} = -\dfrac{\partial\vec{B}}{\partial t}$.

### Ток смещения

Стационарное уравнение $\operatorname{rot}\vec{H} = \vec{j}$ противоречит уравнению непрерывности $\operatorname{div}\vec{j} = -\partial\rho/\partial t$ (так как $\operatorname{div}(\operatorname{rot}\vec{H}) \equiv 0$). Чтобы устранить противоречие, Максвелл добавил **ток смещения** $\vec{j}_{\text{см}}$:

$$
\operatorname{div}\vec{j}_{\text{см}} = -\operatorname{div}\vec{j} = \frac{\partial\rho}{\partial t} = \frac{\partial}{\partial t}(\operatorname{div}\vec{D}) \implies \vec{j}_{\text{см}} = \frac{\partial\vec{D}}{\partial t} = \varepsilon_0\frac{\partial\vec{E}}{\partial t} + \frac{\partial\vec{P}}{\partial t}
$$

### Полная система уравнений Максвелла

| № | Название | Интегральная форма | Дифференциальная форма |
| :--- | :--- | :--- | :--- |
| 1 | Теорема о циркуляции $\vec{E}$ | $\displaystyle\oint_L \vec{E}\cdot d\vec{l} = -\int_S \frac{\partial\vec{B}}{\partial t}\cdot d\vec{S}$ | $\operatorname{rot}\vec{E} = -\dfrac{\partial\vec{B}}{\partial t}$ |
| 2 | Обобщённая теорема о циркуляции $\vec{H}$ | $\displaystyle\oint_L \vec{H}\cdot d\vec{l} = \int_S \left(\vec{j} + \frac{\partial\vec{D}}{\partial t}\right)\cdot d\vec{S}$ | $\operatorname{rot}\vec{H} = \vec{j} + \dfrac{\partial\vec{D}}{\partial t}$ |
| 3 | Теорема Гаусса для $\vec{D}$ | $\displaystyle\oint_S \vec{D}\cdot d\vec{S} = Q_{\text{своб}}$ | $\operatorname{div}\vec{D} = \rho_{\text{своб}}$ |
| 4 | Теорема Гаусса для $\vec{B}$ | $\displaystyle\oint_S \vec{B}\cdot d\vec{S} = 0$ | $\operatorname{div}\vec{B} = 0$ |

**Материальные уравнения:** $\vec{D} = \varepsilon\varepsilon_0\vec{E}$, $\vec{B} = \mu\mu_0\vec{H}$, $\vec{j} = \gamma\vec{E}$.

**Свойства уравнений Максвелла:** сформулированы для покоящихся сред; являются макроскопическими и линейными; содержат все законы электромагнетизма (в частности, закон сохранения заряда); **релятивистски инвариантны** во всех ИСО; несимметричны относительно $\vec{E}$ и $\vec{B}$ (нет магнитных зарядов); предсказывают существование электромагнитных волн.

---

## 4. Колебательный контур и резонанс (билет 23)

### Свободные незатухающие колебания ($R = 0$)

Закон сохранения энергии: $W = \dfrac{q^2}{2C} + \dfrac{L\dot{q}^2}{2} = \text{const}$. Уравнение контура ($-L\ddot{q} = q/C$):

$$
\ddot{q} + \omega_0^2 q = 0, \qquad \omega_0 = \frac{1}{\sqrt{LC}}, \qquad T = 2\pi\sqrt{LC} \quad \text{(формула Томсона)}
$$

$$
q(t) = Q_m\cos(\omega_0 t + \varphi), \qquad I(t) = \dot{q} = \omega_0 Q_m\cos\!\left(\omega_0 t + \varphi + \frac{\pi}{2}\right)
$$

Ток опережает напряжение на конденсаторе $U_C = q/C$ на $\pi/2$.

### Свободные затухающие колебания ($R \neq 0$)

Уравнение контура ($\mathcal{E}_s = U_R + U_C$):

$$
\ddot{q} + 2\delta\dot{q} + \omega_0^2 q = 0, \qquad \delta = \frac{R}{2L}, \qquad \omega_0 = \frac{1}{\sqrt{LC}}
$$

При $\delta < \omega_0$:

$$
q(t) = Q_m e^{-\delta t}\cos(\omega t + \varphi), \qquad \omega = \sqrt{\omega_0^2 - \delta^2} = \sqrt{\frac{1}{LC} - \frac{R^2}{4L^2}}
$$

Логарифмический декремент затухания: $\theta = \delta T = \dfrac{2\pi\delta}{\omega} = \dfrac{\pi R}{L\omega}$.

### Вынужденные колебания и резонанс

При действии внешней ЭДС $\mathcal{E}(t) = U_m\cos(\omega t)$ уравнение контура $\ddot{q} + 2\delta\dot{q} + \omega_0^2 q = \dfrac{U_m}{L}\cos(\omega t)$. Установившиеся колебания:

$$
q(t) = Q_m\cos(\omega t - \varphi), \qquad I(t) = I_m\cos(\omega t - \psi), \qquad \psi = \varphi - \frac{\pi}{2}
$$

$$
Q_m = \frac{U_m}{\omega\sqrt{R^2 + \bigl(\omega L - \frac{1}{\omega C}\bigr)^2}}, \qquad I_m = \frac{U_m}{\sqrt{R^2 + \bigl(\omega L - \frac{1}{\omega C}\bigr)^2}}, \qquad \tan\psi = \frac{\omega L - \frac{1}{\omega C}}{R}
$$

- **Резонанс напряжений на конденсаторе** (и заряда): $\omega_{U\text{ рез}} = \sqrt{\omega_0^2 - 2\delta^2} = \sqrt{\dfrac{1}{LC} - \dfrac{R^2}{2L^2}} \le \omega_0$.
- **Резонанс тока:** возникает при $\omega L = \dfrac{1}{\omega C}$, то есть строго на собственной частоте $\omega_{I\text{ рез}} = \dfrac{1}{\sqrt{LC}} = \omega_0$.

---

## 5. Электромагнитные волны и вектор Умова–Пойнтинга (билет 24)

Из уравнений Максвелла следуют **волновые уравнения** для $\vec{E}$ и $\vec{H}$:

$$
\Delta\vec{E} = \frac{1}{v^2}\frac{\partial^2\vec{E}}{\partial t^2}, \qquad \Delta\vec{H} = \frac{1}{v^2}\frac{\partial^2\vec{H}}{\partial t^2}
$$

**Свойства электромагнитных волн:**
1. **Фазовая скорость:** $v = \dfrac{1}{\sqrt{\varepsilon_0\mu_0\varepsilon\mu}} = \dfrac{c}{\sqrt{\varepsilon\mu}}$ (в вакууме $v = c = 1/\sqrt{\varepsilon_0\mu_0}$).
2. **Поперечность:** векторы $\vec{E}$, $\vec{H}$ и $\vec{v}$ взаимно перпендикулярны и образуют правую тройку.
3. **Синфазность и связь амплитуд:** $\sqrt{\varepsilon\varepsilon_0}\,E = \sqrt{\mu\mu_0}\,H$.
4. **Плотность энергии волны:** $w_{\text{эл}} = w_{\text{м}}$, поэтому $w = \varepsilon\varepsilon_0 E^2 = \mu\mu_0 H^2 = \dfrac{EH}{v}$.

**Вектор Умова–Пойнтинга** (плотность потока электромагнитной энергии):

$$
\vec{S} = [\vec{E} \times \vec{H}], \qquad S = wv = EH
$$

**Импульс и световое давление** (опыт Лебедева, 1908):

$$
\vec{p}_{\text{ед. об.}} = \frac{\vec{S}}{c^2} = \frac{1}{c^2}[\vec{E} \times \vec{H}], \qquad p = w(1 + \rho)
$$

где $\rho$ — коэффициент отражения ($p = 2w$ для зеркала, $p = w$ для абсолютно чёрного тела).

### Шкала электромагнитных волн

| Вид излучения | Длина волны, м | Частота, Гц | Типичные источники |
| :--- | :--- | :--- | :--- |
| Радиоволны | $10^3 \div 10^{-4}$ | $3\cdot 10^5 \div 3\cdot 10^{12}$ | Колебательный контур, вибратор Герца, генераторы |
| Инфракрасное | $5\cdot 10^{-4} \div 8\cdot 10^{-7}$ | $6\cdot 10^{11} \div 3{,}75\cdot 10^{14}$ | Тепловые источники, лампы, лазеры |
| Видимый свет | $8\cdot 10^{-7} \div 4\cdot 10^{-7}$ | $3{,}75\cdot 10^{14} \div 7{,}5\cdot 10^{14}$ | Лампы, лазеры, Солнце |
| Ультрафиолетовое | $4\cdot 10^{-7} \div 10^{-9}$ | $7{,}5\cdot 10^{14} \div 3\cdot 10^{17}$ | Газоразрядные лампы, лазеры |
| Рентгеновское | $2\cdot 10^{-9} \div 6\cdot 10^{-11}$ | $1{,}5\cdot 10^{17} \div 5\cdot 10^{19}$ | Рентгеновские трубки |
| Гамма-излучение | $< 6\cdot 10^{-11}$ | $> 5\cdot 10^{19}$ | Радиоактивный распад, ядерные и космические процессы |
