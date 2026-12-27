#include <jni.h>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include "node.h"
extern "C" JNIEXPORT jint JNICALL
Java_com_kinox_app_MainActivity_startNodeWithArguments(JNIEnv *env, jobject, jobjectArray arguments) {
    jsize count = env->GetArrayLength(arguments);
    std::vector<std::string> values;
    std::vector<char*> argv;
    values.reserve(count); argv.reserve(count);
    for (jsize i = 0; i < count; ++i) {
        auto item = (jstring)env->GetObjectArrayElement(arguments, i);
        const char *chars = env->GetStringUTFChars(item, nullptr);
        values.emplace_back(chars ? chars : "");
        if (chars) env->ReleaseStringUTFChars(item, chars);
        env->DeleteLocalRef(item);
    }
    for (auto &v : values) argv.push_back(v.data());
    return (jint)node::Start((int)argv.size(), argv.data());
}
