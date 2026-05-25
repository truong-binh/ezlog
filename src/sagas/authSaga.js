import {
  SIGNIN_USER,
  SIGNIN_USER_FULFILLED,
  SIGNIN_USER_PENDING,
  SIGNIN_USER_REJECTED,
} from "actions/authAction";
import httpClient from "HttpClient";
import qs from "querystring";
import { call, put, takeLatest } from "redux-saga/effects";

// (TTS)LyLV 2020/04/08 Watcher START
export function* watchUserSignin() {
  yield takeLatest(SIGNIN_USER, userSignin);
}
// (TTS)LyLV 2020/04/08 Watcher END

// (TTS)LyLV 2020/04/08 SAGA START
// saga worker sigin

export function* userSignin(action) {
  yield put({ type: SIGNIN_USER_PENDING, payload: action.payload.username });
  try {
    const responseToken = yield call(signin, action);

    yield put({
      type: SIGNIN_USER_FULFILLED,
      payload: {
        tokenData: responseToken.data,
      },
    });
  } catch (error) {
    // console.log("auth sagas userSignin reject");
    yield put({ type: SIGNIN_USER_REJECTED, payload: error });
  }
}

async function signin(action) {
  const authHeader = Buffer.from(
    `${import.meta.env.REACT_APP_CONSUMER_KEY}:${import.meta.env.REACT_APP_CONSUMER_SECRET}`,
    `binary`,
  ).toString(`base64`);
  const data = {
    grant_type: "password",
    username: action.payload.username,
    password: action.payload.password,
  };
  const responseToken = await httpClient.post(
    "/oauth/token",
    qs.stringify(data),
    {
      headers: {
        Authorization: "Basic " + authHeader,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
  );
  return responseToken;
}

// (TTS)LyLV 2020/04/08 SAGA END
