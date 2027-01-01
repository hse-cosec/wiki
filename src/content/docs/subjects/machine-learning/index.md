---
title: "Машинное обучение"
description: "Полный курс лекций и практик по машинному обучению (3 курс ФКН ВШЭ): байесовская классификация, линейная регрессия и регуляризация, линейная классификация, метрики качества, логистическая регрессия, SVM, градиентный бустинг, BVD и архитектуры CNN."
course: 3
status: AI-draft
source: "95008_Lection1_pdf.md, 95009_Lection2-3_pdf.md, 95007_L5-7_pdf.md, lecture05-linclass_pdf.md, lecture06-linclass_pdf.md, sem08-bvd_pdf.md, sem09-gbm-part1_pdf.md, DLS-CNN_Architectures_pdf.md, homework_2_ipynb.md, 101245_Дзшка_по_машинному_4_ipynb.md"
sidebar:
  order: 1
---

## Содержание курса

### Лекции

1. [Лекция 1. Введение в машинное обучение и оценка качества](./lectures/01-intro-and-risk/) — определение МО, постановки задач (supervised, unsupervised), типы признаков, эмпирический риск, переобучение, кросс-валидация и фильтрация выбросов.
2. [Лекция 2. Статистические (байесовские) методы классификации и EM-алгоритм](./lectures/02-bayesian-classification/) — оптимальный байесовский классификатор, наивный Байес, оценка Парзена–Розенблатта, QDA и LDA, мультиколлинеарность, смеси распределений и EM-алгоритм.
3. [Лекция 3. Линейная регрессия, мультиколлинеарность и регуляризация](./lectures/03-linear-regression-regularization/) — МНК, дельта-правило ADALINE, мультиколлинеарность, байесовский смысл $L_2$- (Ridge) и $L_1$- (Lasso) регуляризации, отбор признаков.
4. [Лекция 4. Линейная классификация, отступы и стохастический градиентный спуск](./lectures/04-linear-classification-and-sgd/) — гиперплоскость и отступ (margin), верхние оценки пороговой функции потерь, нейрон МакКаллока–Питтса, правило Хэбба, теорема Новикова и алгоритм SG.
5. [Лекция 5. Метрики качества классификации и ранжирования](./lectures/05-metrics-roc-pr/) — accuracy и её недостатки, матрица ошибок, precision, recall, $F$-мера, R-точность, AP, lift, ROC-кривая, AUC-ROC, индекс Джини и PR-кривая.
6. [Лекция 6. Логистическая регрессия и метод опорных векторов (SVM)](./lectures/06-logistic-regression-svm/) — оценивание вероятностей, log-loss, экспонентные семейства плотностей, Hard и Soft Margin SVM, двойственная задача, ядра и спрямляющие пространства, RVM.
7. [Лекция 7. Градиентный бустинг над решающими деревьями](./lectures/07-gradient-boosting/) — последовательное построение композиции, антиградиент как сдвиги, обоснование MSE для базовых моделей, инерция Нестерова, проблема экстраполяции и асимптотика.
8. [Лекция 8. Архитектуры свёрточных нейросетей и Transfer Learning](./lectures/08-cnn-architectures-transfer-learning/) — эволюция на ImageNet, LeNet-5, AlexNet, VGG, GoogleNet (Inception), затухание градиентов, Skip Connection, ResNet, DenseNet и сценарии переноса обучения.

### Практики и разборы задач

1. [Практика 1. Разложение ошибки на смещение и разброс (BVD) и бэггинг](./practices/01-bias-variance/) — аналитический вывод шума, смещения и разброса для 1D линейной регрессии (детерминированные и случайные признаки), BVD для деревьев, бэггинг и простое голосование (неравенство Чернова).
2. [Практика 2. Задачи по бустингу, регуляризации и CNN](./practices/02-boosting-and-regularization-tasks/) — несимметричные потери и оценка сложности градиентного бустинга, разбор мультиколлинеарности на задаче `bikes_rent.csv` и практикум по LeNet-5 на MNIST.

## Литература

- *Mohri M., Rostamizadeh A., Talwalkar A.* Foundations of Machine Learning. — MIT Press, 2012.
- *Hastie T., Tibshirani R., Friedman J.* The Elements of Statistical Learning. — Springer, 2009.
- *Davis J., Goadrich M.* The Relationship Between Precision-Recall and ROC Curves. — ICML, 2006.
- *Lu H., Karimireddy S. P., Ponomareva N., Mirrokni V.* Accelerating Gradient Boosting Machines. — AISTATS, 2020.
- *Воронцов К. В.* Курс лекций по машинному обучению (`MachineLearning.ru`).
