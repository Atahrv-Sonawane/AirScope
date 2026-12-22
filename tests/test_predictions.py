import unittest
from unittest.mock import Mock, patch

from fastapi.testclient import TestClient
from backend import main


class PredictionTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)
        self.inputs = dict(location="Bursa", pm2_5=10, pm10=18, temperature=21)

    def test_missing_metrics(self):
        model = Mock()
        with patch.multiple(main, model_pipeline=model, model_metadata={}):
            response = self.client.post("/api/predict", json=self.inputs)
        self.assertEqual(response.status_code, 503)
        model.predict.assert_not_called()

    def test_zero_scores_and_lower_bound(self):
        model = Mock()
        model.predict.return_value = [1]
        metadata = dict(model_name="fixture", algorithm="fixture",
                        evaluation_metrics=dict(test_rmse=3, test_r2=0, test_mae=2))
        with patch.multiple(main, model_pipeline=model, model_metadata=metadata):
            result = self.client.post("/api/predict", json=self.inputs).json()
        self.assertEqual(result["model_metadata"]["test_r2"], 0)
        self.assertEqual(result["uncertainty_interval"]["lower"], 0)
        self.assertEqual(result["uncertainty_interval"]["upper"], 4)
